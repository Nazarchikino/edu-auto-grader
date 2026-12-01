import uuid
from collections.abc import Sequence
from datetime import datetime
from typing import Annotated, NoReturn

from fastapi import APIRouter, Depends, File, Form, Query, Response, UploadFile, status
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_db, require_role
from app.api.v1.auth import serialize_user
from app.core.config import settings
from app.core.exceptions import DomainError
from app.core.security import hash_password_async
from app.core.upload_utils import read_upload_file_limited
from app.models.course import Course, GroupCourseAssignment
from app.models.progress import Submission
from app.models.user import AcademicGroup, User, UserRole
from app.schemas.audit import (
    AcademicYearExportRequest,
    AcademicYearPreviewRead,
    AcademicYearRolloverRequest,
    AcademicYearRolloverResult,
    AuditLogListResponse,
)
from app.schemas.auth import (
    AcademicGroupCreate,
    AcademicGroupRead,
    AcademicGroupUpdate,
    AdminResetPasswordRequest,
    AdminResetPasswordResponse,
    GroupCourseAssignmentUpdate,
    StudentImportResponse,
    UserCreate,
    UserRead,
    UserUpdate,
)
from app.services.academic_year_service import ZIP_MEDIA_TYPE, AcademicYearService
from app.services.audit_service import list_audit_logs, record_audit_event
from app.services.retention_service import delete_submission_files_for_paths_async
from app.services.student_import_service import StudentImportService, generate_temp_password

router = APIRouter(prefix="/admin", tags=["admin"])

AdminUser = Annotated[
    User,
    Depends(require_role(UserRole.ADMIN)),
]


def _normalize_non_empty(value: str, *, field_label: str, code: str) -> str:
    """Обрізає пробіли та перевіряє, що текстове поле не є порожнім."""
    cleaned = value.strip()
    if not cleaned:
        raise DomainError(
            f"Поле «{field_label}» не може бути порожнім.",
            code=code,
            status_code=422,
        )
    return cleaned


def _normalize_email(raw_email: str) -> str:
    """Нормалізує та виконує базову валідацію формату електронної пошти."""
    email = raw_email.strip().lower()
    if (
        not email
        or " " in email
        or email.count("@") != 1
        or email.startswith("@")
        or email.endswith("@")
    ):
        raise DomainError(
            "Некоректний формат електронної пошти.",
            code="INVALID_EMAIL",
            status_code=422,
            context={"email": raw_email},
        )
    local_part, domain_part = email.split("@", maxsplit=1)
    if (
        not local_part
        or "." not in domain_part
        or domain_part.startswith(".")
        or domain_part.endswith(".")
    ):
        raise DomainError(
            "Некоректний формат електронної пошти.",
            code="INVALID_EMAIL",
            status_code=422,
            context={"email": raw_email},
        )
    return email


async def _get_group_or_404(
    db: AsyncSession,
    group_id: uuid.UUID,
    *,
    with_assignments: bool = False,
) -> AcademicGroup:
    """Повертає академічну групу за ID або піднімає DomainError 404."""
    stmt = select(AcademicGroup).where(AcademicGroup.id == group_id)
    if with_assignments:
        stmt = stmt.options(selectinload(AcademicGroup.course_assignments)).execution_options(
            populate_existing=True
        )
    result = await db.execute(stmt)
    group = result.scalar_one_or_none()
    if group is None:
        raise DomainError(
            "Академічну групу не знайдено.",
            code="GROUP_NOT_FOUND",
            status_code=404,
            context={"group_id": str(group_id)},
        )
    return group


async def _validate_and_dedupe_course_ids(
    db: AsyncSession,
    course_ids: Sequence[uuid.UUID],
) -> list[uuid.UUID]:
    """Дедуплікує список course_ids та перевіряє існування всіх зазначених курсів у БД."""
    unique_ids = list(dict.fromkeys(course_ids))
    if not unique_ids:
        return []
    result = await db.execute(select(Course.id).where(Course.id.in_(unique_ids)))
    found_ids = set(result.scalars().all())
    missing_ids = [cid for cid in unique_ids if cid not in found_ids]
    if missing_ids:
        raise DomainError(
            "Один або кілька зазначених навчальних курсів не знайдено.",
            code="COURSE_NOT_FOUND",
            status_code=404,
            context={"missing_course_ids": [str(cid) for cid in missing_ids]},
        )
    return unique_ids


async def _get_user_with_group_or_404(
    db: AsyncSession,
    user_id: uuid.UUID,
) -> User:
    """Повертає користувача із завантаженою групою або піднімає DomainError 404."""
    result = await db.execute(
        select(User)
        .options(selectinload(User.group))
        .where(User.id == user_id)
        .execution_options(populate_existing=True)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise DomainError(
            "Користувача не знайдено.",
            code="USER_NOT_FOUND",
            status_code=404,
            context={"user_id": str(user_id)},
        )
    return user


async def _ensure_group_code_unique(
    db: AsyncSession,
    code: str,
    *,
    exclude_group_id: uuid.UUID | None = None,
) -> None:
    """Перевіряє унікальність шифру академічної групи (Unicode case-insensitive)."""
    stmt = select(AcademicGroup.id, AcademicGroup.code)
    if exclude_group_id is not None:
        stmt = stmt.where(AcademicGroup.id != exclude_group_id)
    result = await db.execute(stmt)
    target_key = code.casefold()
    for _existing_id, existing_code in result.all():
        if existing_code.casefold() == target_key:
            raise DomainError(
                f"Академічна група з шифром «{code}» вже існує.",
                code="GROUP_CODE_EXISTS",
                status_code=409,
                context={"code": code},
            )


async def _ensure_email_unique(
    db: AsyncSession,
    email: str,
    *,
    exclude_user_id: uuid.UUID | None = None,
) -> None:
    """Перевіряє унікальність електронної пошти користувача."""
    stmt = select(User.id).where(func.lower(User.email) == email.lower())
    if exclude_user_id is not None:
        stmt = stmt.where(User.id != exclude_user_id)
    result = await db.execute(stmt)
    if result.scalar_one_or_none() is not None:
        raise DomainError(
            f"Користувач із поштою «{email}» вже зареєстрований.",
            code="USER_EMAIL_EXISTS",
            status_code=409,
            context={"email": email},
        )


async def _ensure_group_list_number_unique(
    db: AsyncSession,
    group_id: uuid.UUID | None,
    list_number: int | None,
    *,
    exclude_user_id: uuid.UUID | None = None,
) -> None:
    """Перевіряє унікальність порядкового номера студента в межах академічної групи."""
    if group_id is None or list_number is None:
        return
    stmt = select(User.id).where(
        User.group_id == group_id,
        User.list_number == list_number,
    )
    if exclude_user_id is not None:
        stmt = stmt.where(User.id != exclude_user_id)
    result = await db.execute(stmt)
    if result.scalar_one_or_none() is not None:
        raise DomainError(
            f"У цій академічній групі студент із номером у списку №{list_number} уже існує.",
            code="USER_GROUP_LIST_NUMBER_EXISTS",
            status_code=409,
            context={
                "group_id": str(group_id),
                "list_number": list_number,
            },
        )


def _raise_user_conflict_from_integrity_error(
    exc: IntegrityError,
    *,
    email: str,
    group_id: uuid.UUID | None,
    list_number: int | None,
) -> NoReturn:
    """Перетворює IntegrityError при збереженні користувача на зрозумілий DomainError 409."""
    err_text = str(exc.orig if exc.orig is not None else exc).lower()
    if "uq_users_group_list_number" in err_text or (
        "group_id" in err_text and "list_number" in err_text
    ):
        raise DomainError(
            f"У цій академічній групі студент із номером у списку №{list_number} уже існує.",
            code="USER_GROUP_LIST_NUMBER_EXISTS",
            status_code=409,
            context={
                "group_id": str(group_id) if group_id is not None else None,
                "list_number": list_number,
            },
        ) from exc
    if "email" in err_text:
        raise DomainError(
            f"Користувач із поштою «{email}» вже зареєстрований.",
            code="USER_EMAIL_EXISTS",
            status_code=409,
            context={"email": email},
        ) from exc
    raise exc


@router.get("/groups", response_model=list[AcademicGroupRead])
async def list_admin_groups(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    include_archived: Annotated[bool, Query()] = True,
) -> list[AcademicGroupRead]:
    """Повертає перелік академічних груп коледжу разом із призначеними курсами."""
    stmt = (
        select(AcademicGroup)
        .options(selectinload(AcademicGroup.course_assignments))
        .order_by(
            AcademicGroup.is_archived.asc(),
            AcademicGroup.course_year.asc(),
            AcademicGroup.code.asc(),
        )
    )
    if not include_archived:
        stmt = stmt.where(AcademicGroup.is_archived.is_(False))
    result = await db.execute(stmt)
    groups = result.scalars().all()
    return [AcademicGroupRead.model_validate(group) for group in groups]


@router.post(
    "/groups",
    response_model=AcademicGroupRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_admin_group(
    payload: AcademicGroupCreate,
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AcademicGroupRead:
    """Створює нову академічну групу у довіднику коледжу (опційно з призначенням курсів)."""
    code = _normalize_non_empty(
        payload.code,
        field_label="Шифр групи",
        code="INVALID_GROUP_CODE",
    )
    specialty = _normalize_non_empty(
        payload.specialty,
        field_label="Спеціальність",
        code="INVALID_SPECIALTY",
    )
    await _ensure_group_code_unique(db, code)

    validated_course_ids: list[uuid.UUID] = []
    if payload.course_ids is not None:
        validated_course_ids = await _validate_and_dedupe_course_ids(
            db,
            payload.course_ids,
        )

    group = AcademicGroup(
        code=code,
        specialty=specialty,
        course_year=payload.course_year,
    )
    db.add(group)
    await db.flush()

    for course_id in validated_course_ids:
        db.add(
            GroupCourseAssignment(
                group_id=group.id,
                course_id=course_id,
            )
        )

    await db.commit()
    loaded_group = await _get_group_or_404(db, group.id, with_assignments=True)
    return AcademicGroupRead.model_validate(loaded_group)


@router.patch("/groups/{group_id}", response_model=AcademicGroupRead)
async def update_admin_group(
    group_id: uuid.UUID,
    payload: AcademicGroupUpdate,
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AcademicGroupRead:
    """Оновлює шифр, спеціальність або курс академічної групи."""
    group = await _get_group_or_404(db, group_id, with_assignments=True)
    fields_set = payload.model_fields_set

    if "code" in fields_set and payload.code is not None:
        normalized_code = _normalize_non_empty(
            payload.code,
            field_label="Шифр групи",
            code="INVALID_GROUP_CODE",
        )
        await _ensure_group_code_unique(
            db,
            normalized_code,
            exclude_group_id=group.id,
        )
        group.code = normalized_code

    if "specialty" in fields_set and payload.specialty is not None:
        group.specialty = _normalize_non_empty(
            payload.specialty,
            field_label="Спеціальність",
            code="INVALID_SPECIALTY",
        )

    if "course_year" in fields_set and payload.course_year is not None:
        group.course_year = payload.course_year

    await db.commit()
    loaded_group = await _get_group_or_404(db, group.id, with_assignments=True)
    return AcademicGroupRead.model_validate(loaded_group)


@router.put("/groups/{group_id}/courses", response_model=AcademicGroupRead)
async def update_admin_group_courses(
    group_id: uuid.UUID,
    payload: GroupCourseAssignmentUpdate,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AcademicGroupRead:
    """Синхронізує перелік навчальних курсів, призначених академічній групі."""
    group = await _get_group_or_404(db, group_id, with_assignments=True)
    validated_course_ids = await _validate_and_dedupe_course_ids(db, payload.course_ids)
    target_set = set(validated_course_ids)

    existing_by_course = {
        assignment.course_id: assignment for assignment in group.course_assignments
    }
    old_course_ids = [str(cid) for cid in sorted(existing_by_course.keys(), key=str)]

    for course_id, assignment in list(existing_by_course.items()):
        if course_id not in target_set:
            await db.delete(assignment)

    for course_id in validated_course_ids:
        if course_id not in existing_by_course:
            db.add(
                GroupCourseAssignment(
                    group_id=group.id,
                    course_id=course_id,
                )
            )

    await record_audit_event(
        db,
        actor=current_admin,
        action="group.courses_update",
        entity_type="academic_group",
        entity_id=group.id,
        summary=(
            f"Оновлено призначені курси для групи «{group.code}» "
            f"({len(validated_course_ids)} курс.)"
        ),
        details={
            "group_code": group.code,
            "old_course_ids": old_course_ids,
            "new_course_ids": [str(cid) for cid in validated_course_ids],
            "courses_count": len(validated_course_ids),
        },
    )

    await db.commit()
    loaded_group = await _get_group_or_404(db, group.id, with_assignments=True)
    return AcademicGroupRead.model_validate(loaded_group)


@router.delete(
    "/groups/{group_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
async def delete_admin_group(
    group_id: uuid.UUID,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    """Видаляє академічну групу та відв'язує студентів, які до неї належали."""
    group = await _get_group_or_404(db, group_id)
    group_code = group.code
    group_specialty = group.specialty
    group_course_year = group.course_year

    await db.execute(
        update(User)
        .where(User.group_id == group.id)
        .values(group_id=None)
    )
    await db.delete(group)
    await record_audit_event(
        db,
        actor=current_admin,
        action="group.delete",
        entity_type="academic_group",
        entity_id=group_id,
        summary=(
            f"Видалено академічну групу «{group_code}» "
            f"({group_course_year} курс, {group_specialty})"
        ),
        details={
            "code": group_code,
            "specialty": group_specialty,
            "course_year": group_course_year,
        },
    )
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/users", response_model=list[UserRead])
async def list_admin_users(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    role: Annotated[UserRole | None, Query()] = None,
    group_id: Annotated[uuid.UUID | None, Query()] = None,
    search: Annotated[str | None, Query(max_length=128)] = None,
) -> list[UserRead]:
    """Повертає перелік облікових записів користувачів із підтримкою фільтрації."""
    stmt = (
        select(User)
        .options(selectinload(User.group))
        .order_by(User.full_name.asc(), User.email.asc())
    )

    if role is not None:
        stmt = stmt.where(User.role == role)

    if group_id is not None:
        stmt = stmt.where(User.group_id == group_id)

    result = await db.execute(stmt)
    users = list(result.scalars().all())

    if search is not None and search.strip():
        needle = search.strip().casefold()
        users = [
            user
            for user in users
            if needle in user.full_name.casefold()
            or needle in user.email.casefold()
            or (user.group is not None and needle in user.group.code.casefold())
        ]

    return [serialize_user(user) for user in users]


@router.post(
    "/users",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_admin_user(
    payload: UserCreate,
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> UserRead:
    """Створює новий обліковий запис студента, викладача або адміністратора."""
    email = _normalize_email(payload.email)
    full_name = _normalize_non_empty(
        payload.full_name,
        field_label="ПІБ користувача",
        code="INVALID_FULL_NAME",
    )
    await _ensure_email_unique(db, email)

    resolved_group_id: uuid.UUID | None = None
    resolved_list_number: int | None = None
    if payload.role == UserRole.STUDENT:
        if payload.group_id is not None:
            await _get_group_or_404(db, payload.group_id)
            resolved_group_id = payload.group_id
        resolved_list_number = payload.list_number
        await _ensure_group_list_number_unique(
            db,
            resolved_group_id,
            resolved_list_number,
        )

    password_hash = await hash_password_async(payload.password)
    user = User(
        email=email,
        password_hash=password_hash,
        full_name=full_name,
        role=payload.role,
        group_id=resolved_group_id,
        list_number=resolved_list_number,
    )
    db.add(user)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        _raise_user_conflict_from_integrity_error(
            exc,
            email=email,
            group_id=resolved_group_id,
            list_number=resolved_list_number,
        )

    created_user = await _get_user_with_group_or_404(db, user.id)
    return serialize_user(created_user)


@router.post(
    "/users/import",
    response_model=StudentImportResponse,
    status_code=status.HTTP_200_OK,
)
async def import_admin_students(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    group_id: Annotated[uuid.UUID, Form()],
    file: Annotated[UploadFile, File()],
) -> StudentImportResponse:
    """Масово імпортує студентів академічної групи з файлу відомості .docx або .txt."""
    filename = file.filename or ""
    try:
        file_bytes = await read_upload_file_limited(
            file,
            max_bytes=settings.MAX_IMPORT_UPLOAD_BYTES,
        )
    finally:
        await file.close()

    service = StudentImportService(db)
    return await service.import_students(
        group_id=group_id,
        filename=filename,
        file_bytes=file_bytes,
    )


@router.patch("/users/{user_id}", response_model=UserRead)
async def update_admin_user(
    user_id: uuid.UUID,
    payload: UserUpdate,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> UserRead:
    """Оновлює облікові дані, роль, академічну групу або номер у списку користувача."""
    user = await _get_user_with_group_or_404(db, user_id)
    fields_set = payload.model_fields_set

    next_email = user.email
    if "email" in fields_set and payload.email is not None:
        normalized_email = _normalize_email(payload.email)
        await _ensure_email_unique(
            db,
            normalized_email,
            exclude_user_id=user.id,
        )
        next_email = normalized_email

    next_full_name = user.full_name
    if "full_name" in fields_set and payload.full_name is not None:
        next_full_name = _normalize_non_empty(
            payload.full_name,
            field_label="ПІБ користувача",
            code="INVALID_FULL_NAME",
        )

    old_role = user.role
    old_group_id = user.group_id
    old_group_code = user.group.code if user.group is not None else None
    new_group_code: str | None = old_group_code

    target_role = user.role
    if "role" in fields_set and payload.role is not None:
        if user.id == current_admin.id and payload.role != UserRole.ADMIN:
            raise DomainError(
                "Неможливо зняти роль адміністратора з власного облікового запису.",
                code="CANNOT_DEMOTE_SELF",
                status_code=409,
                context={"user_id": str(user.id)},
            )
        target_role = payload.role

    next_group_id = user.group_id
    next_list_number = user.list_number
    if target_role == UserRole.STUDENT:
        if "group_id" in fields_set:
            if payload.group_id is not None:
                loaded_target_group = await _get_group_or_404(db, payload.group_id)
                new_group_code = loaded_target_group.code
            else:
                new_group_code = None
            next_group_id = payload.group_id
        if "list_number" in fields_set:
            next_list_number = payload.list_number
        await _ensure_group_list_number_unique(
            db,
            next_group_id,
            next_list_number,
            exclude_user_id=user.id,
        )
    else:
        next_group_id = None
        next_list_number = None
        new_group_code = None

    user.email = next_email
    user.full_name = next_full_name
    user.role = target_role
    user.group_id = next_group_id
    user.list_number = next_list_number

    if "password" in fields_set and payload.password is not None:
        user.password_hash = await hash_password_async(payload.password)
        user.token_version += 1
        if user.id != current_admin.id:
            user.must_change_password = True

    if target_role != old_role or next_group_id != old_group_id:
        change_parts: list[str] = []
        if target_role != old_role:
            change_parts.append(f"роль {old_role.value} → {target_role.value}")
        if next_group_id != old_group_id:
            change_parts.append(
                f"група {old_group_code or '—'} → {new_group_code or '—'}"
            )
        await record_audit_event(
            db,
            actor=current_admin,
            action="user.update",
            entity_type="user",
            entity_id=user.id,
            summary=(
                f"Оновлено користувача «{next_full_name}» ({next_email}): "
                f"{', '.join(change_parts)}"
            ),
            details={
                "target_email": next_email,
                "target_full_name": next_full_name,
                "old_role": old_role.value,
                "new_role": target_role.value,
                "old_group_id": str(old_group_id) if old_group_id is not None else None,
                "new_group_id": str(next_group_id) if next_group_id is not None else None,
                "old_group_code": old_group_code,
                "new_group_code": new_group_code,
            },
        )

    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        _raise_user_conflict_from_integrity_error(
            exc,
            email=next_email,
            group_id=next_group_id,
            list_number=next_list_number,
        )
    updated_user = await _get_user_with_group_or_404(db, user.id)
    return serialize_user(updated_user)


@router.post(
    "/users/{user_id}/reset-password",
    response_model=AdminResetPasswordResponse,
    status_code=status.HTTP_200_OK,
)
async def reset_admin_user_password(
    user_id: uuid.UUID,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    payload: AdminResetPasswordRequest | None = None,
) -> AdminResetPasswordResponse:
    """Скидає пароль користувача, інкрементує token_version і вимагає зміну пароля."""
    user = await _get_user_with_group_or_404(db, user_id)
    resolved_password = (
        payload.new_password
        if payload is not None and payload.new_password is not None
        else generate_temp_password()
    )

    user.password_hash = await hash_password_async(resolved_password)
    user.token_version += 1
    user.must_change_password = True

    await record_audit_event(
        db,
        actor=current_admin,
        action="user.reset_password",
        entity_type="user",
        entity_id=user.id,
        summary=f"Скинуто пароль користувача «{user.full_name}» ({user.email})",
        details={
            "target_email": user.email,
            "target_full_name": user.full_name,
            "target_role": user.role.value,
            "custom_password_provided": bool(
                payload is not None and payload.new_password is not None
            ),
        },
    )

    await db.commit()
    updated_user = await _get_user_with_group_or_404(db, user.id)
    return AdminResetPasswordResponse(
        user=serialize_user(updated_user),
        temp_password=resolved_password,
    )


@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
async def delete_admin_user(
    user_id: uuid.UUID,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    """Видаляє обліковий запис користувача, якщо він не є поточним адміном і не веде курсів."""
    user = await _get_user_with_group_or_404(db, user_id)

    if user.id == current_admin.id:
        raise DomainError(
            "Неможливо видалити власний обліковий запис адміністратора.",
            code="CANNOT_DELETE_SELF",
            status_code=409,
            context={"user_id": str(user.id)},
        )

    owned_courses_result = await db.execute(
        select(func.count(Course.id)).where(Course.teacher_id == user.id)
    )
    owned_courses_count = int(owned_courses_result.scalar_one())
    if owned_courses_count > 0:
        raise DomainError(
            "Неможливо видалити користувача, оскільки за ним закріплені навчальні курси.",
            code="USER_HAS_COURSES",
            status_code=409,
            context={
                "user_id": str(user.id),
                "courses_count": owned_courses_count,
            },
        )

    submission_paths_result = await db.execute(
        select(Submission.file_path).where(
            Submission.student_id == user.id,
            Submission.file_path.is_not(None),
        )
    )
    submission_file_paths = [
        file_path
        for file_path in submission_paths_result.scalars().all()
        if file_path is not None
    ]

    deleted_email = user.email
    deleted_full_name = user.full_name
    deleted_role = user.role.value
    deleted_group_code = user.group.code if user.group is not None else None

    await db.delete(user)
    await record_audit_event(
        db,
        actor=current_admin,
        action="user.delete",
        entity_type="user",
        entity_id=user_id,
        summary=(
            f"Видалено користувача «{deleted_full_name}» "
            f"({deleted_email}, роль: {deleted_role})"
        ),
        details={
            "email": deleted_email,
            "full_name": deleted_full_name,
            "role": deleted_role,
            "group_code": deleted_group_code,
            "deleted_files_count": len(submission_file_paths),
        },
    )
    await db.commit()

    if submission_file_paths:
        await delete_submission_files_for_paths_async(
            submission_file_paths,
            upload_dir=settings.UPLOADS_DIR,
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/audit-logs", response_model=AuditLogListResponse)
async def get_admin_audit_logs(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    action: Annotated[str | None, Query(max_length=64)] = None,
    entity_type: Annotated[str | None, Query(max_length=64)] = None,
    search: Annotated[str | None, Query(max_length=128)] = None,
    date_from: Annotated[datetime | None, Query()] = None,
    date_to: Annotated[datetime | None, Query()] = None,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> AuditLogListResponse:
    """Повертає журнал аудиту критичних дій системи з фільтрацією (тільки для admin)."""
    return await list_audit_logs(
        db,
        action=action,
        entity_type=entity_type,
        search=search,
        date_from=date_from,
        date_to=date_to,
        limit=limit,
        offset=offset,
    )


@router.get("/academic-year/preview", response_model=AcademicYearPreviewRead)
async def preview_academic_year_rollover(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AcademicYearPreviewRead:
    """Повертає попередній огляд переходу навчального року (випускні та перехідні групи)."""
    service = AcademicYearService(db)
    return await service.get_preview()


@router.post(
    "/academic-year/export-archive",
    response_class=Response,
    responses={
        200: {
            "description": "ZIP-архів зведених відомостей випускних груп (.xlsx та .pdf)",
            "content": {
                ZIP_MEDIA_TYPE: {"schema": {"type": "string", "format": "binary"}},
            },
        },
        400: {"description": "Немає випускних груп для експорту"},
    },
)
async def export_academic_year_archive(
    _current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    payload: AcademicYearExportRequest | None = None,
) -> Response:
    """Генерує та віддає ZIP-архів відомостей (.xlsx + .pdf) випускних груп 4-го курсу."""
    service = AcademicYearService(db)
    zip_bytes, filename = await service.export_graduating_archive(
        group_ids=payload.group_ids if payload is not None else None,
    )
    return Response(
        content=zip_bytes,
        media_type=ZIP_MEDIA_TYPE,
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


@router.post("/academic-year/rollover", response_model=AcademicYearRolloverResult)
async def execute_academic_year_rollover(
    payload: AcademicYearRolloverRequest,
    current_admin: AdminUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AcademicYearRolloverResult:
    """Виконує підтверджене завершення навчального року з архівацією випускників."""
    service = AcademicYearService(db)
    return await service.execute_rollover(
        actor=current_admin,
        payload=payload,
    )
