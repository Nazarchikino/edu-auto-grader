import uuid
from collections.abc import Sequence
from datetime import UTC, datetime

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.course import GroupPracticalDeadline
from app.models.progress import Submission
from app.models.user import User
from app.schemas.course import PracticalDeadlineStatus, StudentDeadlineInfoRead


def _ensure_utc(dt: datetime) -> datetime:
    """Нормалізує часову мітку до UTC (зокрема для naive datetime у SQLite)."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC)


def _format_utc_deadline(dt: datetime) -> str:
    """Форматує UTC-дату у читабельний рядок `ДД.ММ.РРРР ГГ:ХХ UTC`."""
    return _ensure_utc(dt).strftime("%d.%m.%Y %H:%M UTC")


def evaluate_student_deadline_info(
    *,
    deadline: GroupPracticalDeadline | None,
    attempts_used: int,
    is_resubmission_locked: bool,
    now: datetime | None = None,
) -> StudentDeadlineInfoRead:
    """Обчислює актуальний статус часових вікон, ліміту спроб і блокування здачі студента."""
    current_now = _ensure_utc(now) if now is not None else datetime.now(UTC)

    available_from = (
        _ensure_utc(deadline.available_from)
        if deadline is not None and deadline.available_from is not None
        else None
    )
    due_date = (
        _ensure_utc(deadline.due_date)
        if deadline is not None and deadline.due_date is not None
        else None
    )
    hard_deadline = (
        _ensure_utc(deadline.hard_deadline)
        if deadline is not None and deadline.hard_deadline is not None
        else None
    )
    max_attempts = deadline.max_attempts if deadline is not None else None
    safe_attempts = max(0, attempts_used)

    status: PracticalDeadlineStatus
    can_submit: bool
    status_message: str | None

    if is_resubmission_locked:
        status = "locked_by_teacher"
        can_submit = False
        status_message = (
            "Оцінку затверджено викладачем. Повторна здача заблокована."
        )
    elif available_from is not None and current_now < available_from:
        status = "not_opened"
        can_submit = False
        status_message = (
            "Прийом роботи ще не відкрито. "
            f"Доступ відкриється {_format_utc_deadline(available_from)}."
        )
    elif hard_deadline is not None and current_now > hard_deadline:
        status = "closed"
        can_submit = False
        status_message = (
            "Термін прийому роботи завершився "
            f"({_format_utc_deadline(hard_deadline)})."
        )
    elif max_attempts is not None and safe_attempts >= max_attempts:
        status = "attempts_exhausted"
        can_submit = False
        status_message = (
            "Вичерпано максимальну кількість спроб здачі "
            f"({safe_attempts} із {max_attempts})."
        )
    elif due_date is not None and current_now > due_date:
        status = "late_allowed"
        can_submit = True
        status_message = (
            f"Термін здачі минув ({_format_utc_deadline(due_date)}). "
            "Здача ще можлива, але буде позначена як прострочена."
        )
    else:
        status = "open"
        can_submit = True
        status_message = None

    return StudentDeadlineInfoRead(
        available_from=available_from,
        due_date=due_date,
        hard_deadline=hard_deadline,
        max_attempts=max_attempts,
        attempts_used=safe_attempts,
        is_resubmission_locked=is_resubmission_locked,
        can_submit=can_submit,
        status=status,
        status_message=status_message,
    )


async def fetch_student_deadline_info_map(
    db: AsyncSession,
    *,
    student: User,
    practical_ids: Sequence[uuid.UUID],
    now: datetime | None = None,
) -> dict[uuid.UUID, StudentDeadlineInfoRead]:
    """Пакетно обчислює StudentDeadlineInfoRead для набору практичних робіт без N+1 запитів."""
    unique_ids = list(dict.fromkeys(practical_ids))
    if not unique_ids:
        return {}

    reference_now = _ensure_utc(now) if now is not None else datetime.now(UTC)

    deadlines_by_practical: dict[uuid.UUID, GroupPracticalDeadline] = {}
    if student.group_id is not None:
        dl_stmt = select(GroupPracticalDeadline).where(
            GroupPracticalDeadline.group_id == student.group_id,
            GroupPracticalDeadline.practical_id.in_(unique_ids),
        )
        dl_result = await db.execute(dl_stmt)
        for dl in dl_result.scalars().all():
            deadlines_by_practical[dl.practical_id] = dl

    sub_stmt = (
        select(
            Submission.practical_id,
            func.count(Submission.id),
            func.max(case((Submission.is_resubmission_locked.is_(True), 1), else_=0)),
        )
        .where(
            Submission.student_id == student.id,
            Submission.practical_id.in_(unique_ids),
        )
        .group_by(Submission.practical_id)
    )
    sub_result = await db.execute(sub_stmt)

    attempts_by_practical: dict[uuid.UUID, int] = {}
    locked_by_practical: dict[uuid.UUID, bool] = {}
    for row in sub_result.all():
        prac_id: uuid.UUID = row[0]
        attempts_by_practical[prac_id] = int(row[1] or 0)
        locked_flag: int | None = row[2]
        locked_by_practical[prac_id] = bool(locked_flag)

    return {
        prac_id: evaluate_student_deadline_info(
            deadline=deadlines_by_practical.get(prac_id),
            attempts_used=attempts_by_practical.get(prac_id, 0),
            is_resubmission_locked=locked_by_practical.get(prac_id, False),
            now=reference_now,
        )
        for prac_id in unique_ids
    }


__all__ = [
    "_ensure_utc",
    "evaluate_student_deadline_info",
    "fetch_student_deadline_info_map",
]
