import uuid
from collections.abc import Mapping
from datetime import UTC, datetime

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditLog
from app.models.user import User, UserRole
from app.schemas.audit import AuditLogListResponse, AuditLogRead


def _ensure_utc(value: datetime) -> datetime:
    """Нормалізує мітку часу до UTC для коректних фільтрів діапазону дат."""
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _is_postgresql_session(session: AsyncSession) -> bool:
    """Перевіряє, чи підключена сесія БД до PostgreSQL (для вибору стратегії ILIKE)."""
    bind: object = getattr(session, "bind", None)
    if bind is None:
        get_bind = getattr(session, "get_bind", None)
        if callable(get_bind):
            try:
                bind = get_bind()
            except Exception:
                bind = None
    dialect: object = getattr(bind, "dialect", None)
    dialect_name: object = getattr(dialect, "name", None)
    return isinstance(dialect_name, str) and dialect_name.startswith("postgresql")


async def record_audit_event(
    session: AsyncSession,
    *,
    actor: User,
    action: str,
    entity_type: str,
    entity_id: uuid.UUID | str | None,
    summary: str,
    details: Mapping[str, object] | None = None,
) -> AuditLog:
    """Додає запис у журнал аудиту в межах поточної транзакції сесії БД."""
    resolved_role = (
        actor.role.value if isinstance(actor.role, UserRole) else str(actor.role)
    )
    resolved_entity_id = str(entity_id)[:64] if entity_id is not None else None
    entry = AuditLog(
        actor_id=actor.id,
        actor_email=actor.email[:255],
        actor_role=resolved_role[:32],
        action=action.strip()[:64],
        entity_type=entity_type.strip()[:64],
        entity_id=resolved_entity_id,
        summary=summary.strip()[:500],
        details=dict(details) if details is not None else {},
        created_at=datetime.now(UTC),
    )
    session.add(entry)
    return entry


async def list_audit_logs(
    session: AsyncSession,
    *,
    action: str | None = None,
    entity_type: str | None = None,
    search: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    limit: int = 50,
    offset: int = 0,
) -> AuditLogListResponse:
    """Повертає пагінований список записів журналу аудиту з фільтрацією."""
    base_stmt = select(AuditLog)

    if action is not None and action.strip():
        base_stmt = base_stmt.where(AuditLog.action == action.strip())

    if entity_type is not None and entity_type.strip():
        base_stmt = base_stmt.where(AuditLog.entity_type == entity_type.strip())

    if date_from is not None:
        base_stmt = base_stmt.where(AuditLog.created_at >= _ensure_utc(date_from))

    if date_to is not None:
        base_stmt = base_stmt.where(AuditLog.created_at <= _ensure_utc(date_to))

    cleaned_search = search.strip() if search is not None else ""
    use_sql_search = bool(cleaned_search) and _is_postgresql_session(session)

    if use_sql_search:
        pattern = f"%{cleaned_search}%"
        base_stmt = base_stmt.where(
            or_(
                AuditLog.actor_email.ilike(pattern),
                AuditLog.summary.ilike(pattern),
            )
        )

    if cleaned_search and not use_sql_search:
        # Unicode case-insensitive фільтрація для SQLite у тестах (підтримка кирилиці).
        ordered_stmt = base_stmt.order_by(
            AuditLog.created_at.desc(),
            AuditLog.id.desc(),
        )
        all_rows = list((await session.execute(ordered_stmt)).scalars().all())
        needle = cleaned_search.casefold()
        matched_rows = [
            row
            for row in all_rows
            if needle in row.actor_email.casefold() or needle in row.summary.casefold()
        ]
        total = len(matched_rows)
        page_rows = matched_rows[offset : offset + limit]
    else:
        count_stmt = select(func.count()).select_from(base_stmt.subquery())
        total = int((await session.execute(count_stmt)).scalar_one())
        page_stmt = (
            base_stmt.order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
            .offset(offset)
            .limit(limit)
        )
        page_rows = list((await session.execute(page_stmt)).scalars().all())

    return AuditLogListResponse(
        items=[AuditLogRead.model_validate(item) for item in page_rows],
        total=total,
        limit=limit,
        offset=offset,
    )


__all__ = [
    "list_audit_logs",
    "record_audit_event",
]
