import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AuditLogRead(BaseModel):
    """Запис журналу аудиту критичних дій користувачів."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    actor_id: uuid.UUID | None = None
    actor_email: str
    actor_role: str
    action: str
    entity_type: str
    entity_id: str | None = None
    summary: str
    details: dict[str, object] = Field(default_factory=dict)
    created_at: datetime


class AuditLogListResponse(BaseModel):
    """Пагінована відповідь журналу аудиту критичних дій."""

    model_config = ConfigDict(extra="forbid")

    items: list[AuditLogRead] = Field(default_factory=list)
    total: int = Field(..., ge=0)
    limit: int = Field(..., ge=1, le=200)
    offset: int = Field(..., ge=0)


class GraduatingGroupPreviewRead(BaseModel):
    """Попередня інформація про випускну групу 4-го курсу, яка підлягає архівації."""

    model_config = ConfigDict(extra="forbid")

    id: uuid.UUID
    name: str
    specialty: str
    course_year: int = Field(..., ge=1, le=4)
    student_count: int = Field(..., ge=0)
    submissions_count: int = Field(..., ge=0)
    files_count: int = Field(..., ge=0)


class PromotingGroupPreviewRead(BaseModel):
    """Попередня інформація про активну групу 1–3 курсів, яка переводиться на курс вище."""

    model_config = ConfigDict(extra="forbid")

    id: uuid.UUID
    name: str
    specialty: str
    current_course_year: int = Field(..., ge=1, le=3)
    next_course_year: int = Field(..., ge=2, le=4)
    student_count: int = Field(..., ge=0)


class AcademicYearPreviewRead(BaseModel):
    """Зведений план завершення навчального року для майстра адміністратора."""

    model_config = ConfigDict(extra="forbid")

    graduating_groups: list[GraduatingGroupPreviewRead] = Field(default_factory=list)
    promoting_groups: list[PromotingGroupPreviewRead] = Field(default_factory=list)
    archived_groups_count: int = Field(..., ge=0)


class AcademicYearExportRequest(BaseModel):
    """Опційний запит вибіркового експорту архіву відомостей випускних груп."""

    model_config = ConfigDict(extra="forbid")

    group_ids: list[uuid.UUID] | None = None


class AcademicYearRolloverRequest(BaseModel):
    """Запит на підтверджене завершення навчального року з архівацією випускників."""

    model_config = ConfigDict(extra="forbid")

    confirm_phrase: str = Field(..., min_length=1, max_length=128)
    cleanup_graduating_files: bool = True


class AcademicYearRolloverResult(BaseModel):
    """Підсумковий звіт після виконання переходу навчального року."""

    model_config = ConfigDict(extra="forbid")

    archived_groups_count: int = Field(..., ge=0)
    promoted_groups_count: int = Field(..., ge=0)
    cleaned_files_count: int = Field(..., ge=0)
    archived_group_names: list[str] = Field(default_factory=list)
    promoted_group_names: list[str] = Field(default_factory=list)
