import uuid
from decimal import Decimal
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.progress import QuizAttempt, Submission
    from app.models.user import User


class CourseSlug(StrEnum):
    """Доступні дисципліни (ідентифікатори курсів)."""

    WORD = "word"
    EXCEL = "excel"
    ACCESS = "access"
    HTML = "html"


ALLOWED_COURSE_SLUGS: tuple[CourseSlug, ...] = (
    CourseSlug.WORD,
    CourseSlug.EXCEL,
    CourseSlug.ACCESS,
    CourseSlug.HTML,
)
MAX_COURSES_COUNT: int = len(ALLOWED_COURSE_SLUGS)


class PracticalFormat(StrEnum):
    """Формати практичних робіт для ядра автоперевірки."""

    DOCX = "docx"
    XLSX = "xlsx"
    ACCDB = "accdb"
    HTML = "html"


def _enum_values(enum_cls: type[StrEnum]) -> list[str]:
    """Повертає список рядкових значень Enum для збереження у PostgreSQL ENUM."""
    return [member.value for member in enum_cls]


class Course(Base):
    """Навчальний курс із дисципліни (таблиця `courses`)."""

    __tablename__ = "courses"
    __table_args__ = (Index("ix_courses_teacher_id", "teacher_id"),)

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    slug: Mapped[CourseSlug] = mapped_column(
        Enum(
            CourseSlug,
            name="course_slug",
            values_callable=_enum_values,
        ),
        unique=True,
        nullable=False,
        index=True,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
    )

    teacher: Mapped["User"] = relationship("User")
    modules: Mapped[list["Module"]] = relationship(
        "Module",
        back_populates="course",
        cascade="all, delete-orphan",
        order_by="Module.order_index",
    )


class Module(Base):
    """Навчальний модуль курсу з лекцією, тестом та практичною (таблиця `modules`)."""

    __tablename__ = "modules"
    __table_args__ = (
        Index("ix_modules_course_order", "course_id", "order_index"),
        UniqueConstraint(
            "course_id",
            "order_index",
            name="uq_modules_course_order_index",
        ),
        CheckConstraint(
            "quiz_sample_size IS NULL OR quiz_sample_size >= 1",
            name="ck_modules_quiz_sample_size_positive",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    course_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("courses.id", ondelete="CASCADE"),
        nullable=False,
    )
    order_index: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    lecture_content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    quiz_sample_size: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        default=None,
    )

    course: Mapped[Course] = relationship(
        "Course",
        back_populates="modules",
    )
    quiz_questions: Mapped[list["QuizQuestion"]] = relationship(
        "QuizQuestion",
        back_populates="module",
        cascade="all, delete-orphan",
        order_by=lambda: (QuizQuestion.order_index.asc(), QuizQuestion.id.asc()),
    )
    practical: Mapped["Practical | None"] = relationship(
        "Practical",
        back_populates="module",
        uselist=False,
        cascade="all, delete-orphan",
    )
    quiz_attempts: Mapped[list["QuizAttempt"]] = relationship(
        "QuizAttempt",
        back_populates="module",
        cascade="all, delete-orphan",
    )


class QuizQuestion(Base):
    """Тестове питання для допуску до практичної роботи модуля (таблиця `quiz_questions`)."""

    __tablename__ = "quiz_questions"
    __table_args__ = (
        Index("ix_quiz_questions_module_order", "module_id", "order_index"),
        CheckConstraint(
            "question_type IN ('single', 'multiple')",
            name="ck_quiz_questions_question_type_valid",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    module_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("modules.id", ondelete="CASCADE"),
        nullable=False,
    )
    order_index: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )
    question_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    question_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="single",
        server_default="single",
    )
    options: Mapped[list[str]] = mapped_column(
        JSONB,
        nullable=False,
    )
    correct_option_index: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
    )
    correct_option_indices: Mapped[list[int]] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default=text("'[]'::jsonb"),
    )

    module: Mapped[Module] = relationship(
        "Module",
        back_populates="quiz_questions",
    )

    def resolved_correct_option_indices(self) -> list[int]:
        """Повертає відсортований список індексів правильних відповідей із fallback для legacy."""
        if self.correct_option_indices:
            return sorted({int(idx) for idx in self.correct_option_indices})
        return [int(self.correct_option_index)]


class Practical(Base):
    """Практична робота модуля з варіантами та правилами автоперевірки (таблиця `practicals`)."""

    __tablename__ = "practicals"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    module_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("modules.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    instructions: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    format_type: Mapped[PracticalFormat] = mapped_column(
        Enum(
            PracticalFormat,
            name="practical_format",
            values_callable=_enum_values,
        ),
        nullable=False,
    )
    max_score: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal("12.00"),
        server_default=text("12.00"),
        nullable=False,
    )
    variants: Mapped[list[dict[str, object]]] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )
    grading_rules: Mapped[list[dict[str, object]]] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )
    needs_rules_review: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )
    template_file_path: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )
    template_file_name: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )
    template_file_hash: Mapped[str | None] = mapped_column(
        String(64),
        nullable=True,
    )

    module: Mapped[Module] = relationship(
        "Module",
        back_populates="practical",
    )
    submissions: Mapped[list["Submission"]] = relationship(
        "Submission",
        back_populates="practical",
        cascade="all, delete-orphan",
    )
