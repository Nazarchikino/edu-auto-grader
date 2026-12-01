import uuid
from datetime import UTC, datetime
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    SmallInteger,
    String,
    Uuid,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.course import GroupCourseAssignment, GroupPracticalDeadline

MIN_COURSE_YEAR: int = 1
MAX_COURSE_YEAR: int = 4


class UserRole(StrEnum):
    """Ролі користувачів у системі."""

    STUDENT = "student"
    TEACHER = "teacher"
    ADMIN = "admin"


def _enum_values(enum_cls: type[UserRole]) -> list[str]:
    """Повертає список рядкових значень Enum для збереження у PostgreSQL ENUM."""
    return [member.value for member in enum_cls]


class AcademicGroup(Base):
    """Академічна група коледжу (таблиця `academic_groups`)."""

    __tablename__ = "academic_groups"
    __table_args__ = (
        CheckConstraint(
            f"course_year >= {MIN_COURSE_YEAR} AND course_year <= {MAX_COURSE_YEAR}",
            name="ck_academic_groups_course_year_range",
        ),
        Index("ix_groups_is_archived", "is_archived"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    code: Mapped[str] = mapped_column(
        String(32),
        unique=True,
        nullable=False,
        index=True,
    )
    specialty: Mapped[str] = mapped_column(
        String(128),
        nullable=False,
    )
    course_year: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
    )
    is_archived: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("false"),
    )
    archived_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    users: Mapped[list["User"]] = relationship(
        "User",
        back_populates="group",
    )
    course_assignments: Mapped[list["GroupCourseAssignment"]] = relationship(
        "GroupCourseAssignment",
        back_populates="group",
        cascade="all, delete-orphan",
    )
    practical_deadlines: Mapped[list["GroupPracticalDeadline"]] = relationship(
        "GroupPracticalDeadline",
        back_populates="group",
        cascade="all, delete-orphan",
    )

    @property
    def assigned_course_ids(self) -> list[uuid.UUID]:
        """Повертає список ID призначених курсів, якщо зв'язок завантажено."""
        if "course_assignments" not in self.__dict__:
            return []
        return [assignment.course_id for assignment in self.course_assignments]


class User(Base):
    """Користувач системи: студент, викладач або адміністратор (таблиця `users`)."""

    __tablename__ = "users"
    __table_args__ = (
        Index("ix_users_group_id", "group_id"),
        Index(
            "uq_users_group_list_number",
            "group_id",
            "list_number",
            unique=True,
            postgresql_where=text("group_id IS NOT NULL AND list_number IS NOT NULL"),
            sqlite_where=text("group_id IS NOT NULL AND list_number IS NOT NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
        index=True,
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    role: Mapped[UserRole] = mapped_column(
        Enum(
            UserRole,
            name="user_role",
            values_callable=_enum_values,
        ),
        nullable=False,
    )
    group_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("academic_groups.id", ondelete="SET NULL"),
        nullable=True,
    )
    list_number: Mapped[int | None] = mapped_column(
        SmallInteger,
        nullable=True,
    )
    token_version: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )
    must_change_password: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("false"),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )

    group: Mapped[AcademicGroup | None] = relationship(
        "AcademicGroup",
        back_populates="users",
    )
