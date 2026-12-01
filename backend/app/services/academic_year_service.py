import io
import uuid
import zipfile
from collections.abc import Sequence
from datetime import UTC, datetime
from pathlib import Path

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.core.config import settings
from app.core.exceptions import DomainError
from app.models.progress import Submission
from app.models.user import AcademicGroup, User, UserRole
from app.schemas.audit import (
    AcademicYearPreviewRead,
    AcademicYearRolloverRequest,
    AcademicYearRolloverResult,
    GraduatingGroupPreviewRead,
    PromotingGroupPreviewRead,
)
from app.services.audit_service import record_audit_event
from app.services.export_service import (
    ExportService,
    GroupJournalBundle,
    _sanitize_filename_token,
    render_group_journal_pdf,
    render_group_journal_xlsx,
)
from app.services.retention_service import delete_submission_files_for_paths_async

ACADEMIC_YEAR_ROLLOVER_CONFIRM_PHRASE: str = "ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК"
ZIP_MEDIA_TYPE: str = "application/zip"


def _build_graduating_journals_zip(bundles: Sequence[GroupJournalBundle]) -> bytes:
    """Генерує .xlsx і .pdf відомості груп та пакує їх у єдиний ZIP-архів (у threadpool)."""
    buffer = io.BytesIO()
    used_slugs: dict[str, int] = {}

    with zipfile.ZipFile(
        buffer,
        mode="w",
        compression=zipfile.ZIP_DEFLATED,
    ) as archive:
        for bundle in bundles:
            base_slug = _sanitize_filename_token(bundle.group.code)
            collision_idx = used_slugs.get(base_slug, 0)
            used_slugs[base_slug] = collision_idx + 1
            group_slug = (
                base_slug if collision_idx == 0 else f"{base_slug}_{collision_idx + 1}"
            )

            xlsx_bytes = render_group_journal_xlsx(
                journal=bundle.journal,
                practicals=bundle.practicals,
            )
            pdf_bytes = render_group_journal_pdf(
                journal=bundle.journal,
                practicals=bundle.practicals,
            )
            archive.writestr(f"{group_slug}_journal.xlsx", xlsx_bytes)
            archive.writestr(f"{group_slug}_journal.pdf", pdf_bytes)

    return buffer.getvalue()


class AcademicYearService:
    """Сервіс майстра завершення навчального року, архівації випускників та ZIP-експорту."""

    def __init__(
        self,
        db: AsyncSession,
        *,
        uploads_dir: Path | None = None,
    ) -> None:
        self._db = db
        self._uploads_dir = uploads_dir if uploads_dir is not None else settings.UPLOADS_DIR

    async def get_preview(self) -> AcademicYearPreviewRead:
        """Формує попередній план завершення навчального року для активних груп."""
        active_groups_result = await self._db.execute(
            select(AcademicGroup)
            .where(AcademicGroup.is_archived.is_(False))
            .order_by(AcademicGroup.course_year.asc(), AcademicGroup.code.asc())
        )
        active_groups = list(active_groups_result.scalars().all())

        archived_count_result = await self._db.execute(
            select(func.count(AcademicGroup.id)).where(
                AcademicGroup.is_archived.is_(True)
            )
        )
        archived_groups_count = int(archived_count_result.scalar_one())

        active_group_ids = [group.id for group in active_groups]
        student_counts_by_group: dict[uuid.UUID, int] = {}
        if active_group_ids:
            student_counts_result = await self._db.execute(
                select(User.group_id, func.count(User.id))
                .where(
                    User.group_id.in_(active_group_ids),
                    User.role == UserRole.STUDENT,
                )
                .group_by(User.group_id)
            )
            for grp_id, count_val in student_counts_result.all():
                if grp_id is not None:
                    student_counts_by_group[grp_id] = int(count_val)

        graduating_raw = [group for group in active_groups if group.course_year == 4]
        promoting_raw = [
            group for group in active_groups if group.course_year in (1, 2, 3)
        ]

        graduating_ids = [group.id for group in graduating_raw]
        submissions_count_by_group: dict[uuid.UUID, int] = {}
        files_count_by_group: dict[uuid.UUID, int] = {}

        if graduating_ids:
            sub_rows_result = await self._db.execute(
                select(User.group_id, Submission.file_path, Submission.raw_code)
                .join(User, Submission.student_id == User.id)
                .where(
                    User.group_id.in_(graduating_ids),
                    User.role == UserRole.STUDENT,
                )
            )
            for grp_id, file_path, raw_code in sub_rows_result.all():
                if grp_id is None:
                    continue
                submissions_count_by_group[grp_id] = (
                    submissions_count_by_group.get(grp_id, 0) + 1
                )
                has_file = bool(file_path and file_path.strip())
                has_code = bool(raw_code and raw_code.strip())
                if has_file or has_code:
                    files_count_by_group[grp_id] = (
                        files_count_by_group.get(grp_id, 0) + 1
                    )

        graduating_groups = [
            GraduatingGroupPreviewRead(
                id=group.id,
                name=group.code,
                specialty=group.specialty,
                course_year=group.course_year,
                student_count=student_counts_by_group.get(group.id, 0),
                submissions_count=submissions_count_by_group.get(group.id, 0),
                files_count=files_count_by_group.get(group.id, 0),
            )
            for group in graduating_raw
        ]
        promoting_groups = [
            PromotingGroupPreviewRead(
                id=group.id,
                name=group.code,
                specialty=group.specialty,
                current_course_year=group.course_year,
                next_course_year=group.course_year + 1,
                student_count=student_counts_by_group.get(group.id, 0),
            )
            for group in promoting_raw
        ]

        return AcademicYearPreviewRead(
            graduating_groups=graduating_groups,
            promoting_groups=promoting_groups,
            archived_groups_count=archived_groups_count,
        )

    async def export_graduating_archive(
        self,
        *,
        group_ids: Sequence[uuid.UUID] | None = None,
    ) -> tuple[bytes, str]:
        """Генерує ZIP-архів відомостей (.xlsx та .pdf) для випускних груп 4-го курсу."""
        if group_ids is None:
            result = await self._db.execute(
                select(AcademicGroup)
                .where(
                    AcademicGroup.is_archived.is_(False),
                    AcademicGroup.course_year == 4,
                )
                .order_by(AcademicGroup.code.asc())
            )
            target_groups = list(result.scalars().all())
        else:
            unique_ids = list(dict.fromkeys(group_ids))
            if not unique_ids:
                raise DomainError(
                    "Не вказано жодної академічної групи для формування архіву відомостей.",
                    code="NO_GRADUATING_GROUPS",
                    status_code=400,
                )
            result = await self._db.execute(
                select(AcademicGroup)
                .where(AcademicGroup.id.in_(unique_ids))
                .order_by(AcademicGroup.code.asc())
            )
            found_groups = list(result.scalars().all())
            found_ids = {group.id for group in found_groups}
            missing_ids = [gid for gid in unique_ids if gid not in found_ids]
            if missing_ids:
                raise DomainError(
                    "Одну або кілька зазначених академічних груп не знайдено.",
                    code="GROUP_NOT_FOUND",
                    status_code=404,
                    context={"missing_group_ids": [str(gid) for gid in missing_ids]},
                )
            target_groups = found_groups

        if not target_groups:
            raise DomainError(
                "Немає активних випускних груп 4-го курсу для експорту архіву відомостей.",
                code="NO_GRADUATING_GROUPS",
                status_code=400,
            )

        export_service = ExportService(self._db)
        bundles: list[GroupJournalBundle] = []
        for group in target_groups:
            bundle = await export_service.build_journal_bundle(group_id=group.id)
            bundles.append(bundle)

        zip_bytes = await run_in_threadpool(_build_graduating_journals_zip, bundles)
        date_stamp = datetime.now(UTC).strftime("%Y-%m-%d")
        filename = f"academic_year_graduating_journals_{date_stamp}.zip"
        return zip_bytes, filename

    async def execute_rollover(
        self,
        *,
        actor: User,
        payload: AcademicYearRolloverRequest,
    ) -> AcademicYearRolloverResult:
        """Атомарно архівує 4-й курс, переводить 1–3 курси на курс вище та очищує файли."""
        if payload.confirm_phrase.strip() != ACADEMIC_YEAR_ROLLOVER_CONFIRM_PHRASE:
            raise DomainError(
                "Невірна фраза підтвердження. Введіть точно: "
                f"«{ACADEMIC_YEAR_ROLLOVER_CONFIRM_PHRASE}».",
                code="INVALID_CONFIRM_PHRASE",
                status_code=422,
            )

        active_groups_result = await self._db.execute(
            select(AcademicGroup)
            .where(AcademicGroup.is_archived.is_(False))
            .order_by(AcademicGroup.course_year.desc(), AcademicGroup.code.asc())
        )
        active_groups = list(active_groups_result.scalars().all())

        graduating_groups = sorted(
            [group for group in active_groups if group.course_year == 4],
            key=lambda item: item.code.lower(),
        )
        promoting_groups = sorted(
            [group for group in active_groups if group.course_year in (1, 2, 3)],
            key=lambda item: (item.course_year, item.code.lower()),
        )

        now_utc = datetime.now(UTC)
        archived_group_names: list[str] = []
        for group in graduating_groups:
            group.is_archived = True
            group.archived_at = now_utc
            archived_group_names.append(group.code)

        paths_to_delete: list[str] = []
        cleaned_submissions_count = 0
        if payload.cleanup_graduating_files and graduating_groups:
            graduating_ids = [group.id for group in graduating_groups]
            submissions_result = await self._db.execute(
                select(Submission)
                .join(User, Submission.student_id == User.id)
                .where(
                    User.group_id.in_(graduating_ids),
                    or_(
                        Submission.file_path.is_not(None),
                        Submission.raw_code.is_not(None),
                    ),
                )
            )
            for submission in submissions_result.scalars().all():
                if submission.file_path is not None and submission.file_path.strip():
                    paths_to_delete.append(submission.file_path)
                submission.file_path = None
                submission.raw_code = None
                cleaned_submissions_count += 1

        promoted_group_names: list[str] = []
        for group in promoting_groups:
            group.course_year += 1
            promoted_group_names.append(group.code)

        scheduled_unique_files = len(
            {raw.strip() for raw in paths_to_delete if raw.strip()}
        )

        await record_audit_event(
            self._db,
            actor=actor,
            action="academic_year.rollover",
            entity_type="academic_year",
            entity_id=None,
            summary=(
                f"Завершено навчальний рік: архівовано груп 4-го курсу — "
                f"{len(archived_group_names)}, переведено груп 1–3 курсів — "
                f"{len(promoted_group_names)}"
            ),
            details={
                "archived_groups_count": len(archived_group_names),
                "promoted_groups_count": len(promoted_group_names),
                "cleanup_graduating_files": payload.cleanup_graduating_files,
                "cleaned_submissions_count": cleaned_submissions_count,
                "scheduled_files_cleanup_count": scheduled_unique_files,
                "archived_group_names": archived_group_names,
                "promoted_group_names": promoted_group_names,
            },
        )

        await self._db.commit()

        cleaned_files_count = 0
        if paths_to_delete:
            cleaned_files_count = await delete_submission_files_for_paths_async(
                paths_to_delete,
                upload_dir=self._uploads_dir,
            )

        return AcademicYearRolloverResult(
            archived_groups_count=len(archived_group_names),
            promoted_groups_count=len(promoted_group_names),
            cleaned_files_count=cleaned_files_count,
            archived_group_names=archived_group_names,
            promoted_group_names=promoted_group_names,
        )


__all__ = [
    "ACADEMIC_YEAR_ROLLOVER_CONFIRM_PHRASE",
    "ZIP_MEDIA_TYPE",
    "AcademicYearService",
]
