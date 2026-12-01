import uuid
from collections.abc import Sequence
from datetime import UTC, datetime
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_serializer,
    field_validator,
    model_validator,
)

from app.models.course import CourseSlug, PracticalFormat
from app.schemas.grading import GradingRule

QuizQuestionType = Literal["single", "multiple"]
PracticalDeadlineStatus = Literal[
    "open",
    "not_opened",
    "late_allowed",
    "closed",
    "locked_by_teacher",
    "attempts_exhausted",
]


def _normalize_optional_utc(value: datetime | None) -> datetime | None:
    """Нормалізує опційну мітку дати/часу до UTC (наївні значення трактуються як UTC)."""
    if value is None:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def normalize_quiz_correct_options(
    *,
    question_type: QuizQuestionType,
    options_count: int,
    correct_option_index: int | None,
    correct_option_indices: Sequence[int] | None,
) -> tuple[int, list[int]]:
    """Валідує й нормалізує правильні індекси відповіді для single та multiple питань."""
    if correct_option_indices is not None:
        if any(idx < 0 or idx >= options_count for idx in correct_option_indices):
            raise ValueError(
                "Індекс правильної відповіді виходить за межі списку варіантів."
            )
        normalized = sorted({int(idx) for idx in correct_option_indices})
        if question_type == "single":
            if len(normalized) != 1:
                raise ValueError(
                    "Для питання типу 'single' необхідно вказати рівно одну правильну відповідь."
                )
            if correct_option_index is not None:
                if correct_option_index < 0 or correct_option_index >= options_count:
                    raise ValueError(
                        "Індекс правильної відповіді виходить за межі списку варіантів."
                    )
                if correct_option_index != normalized[0]:
                    raise ValueError(
                        "correct_option_index не узгоджується з correct_option_indices."
                    )
            return normalized[0], normalized

        if len(normalized) < 2:
            raise ValueError(
                "Для питання з множинним вибором ('multiple') необхідно вказати щонайменше "
                "2 правильні відповіді; для однієї відповіді оберіть тип 'single'."
            )
        if correct_option_index is not None:
            if correct_option_index < 0 or correct_option_index >= options_count:
                raise ValueError(
                    "Індекс правильної відповіді виходить за межі списку варіантів."
                )
            if correct_option_index not in normalized:
                raise ValueError(
                    "correct_option_index має входити до списку correct_option_indices."
                )
        return normalized[0], normalized

    if question_type == "multiple":
        raise ValueError(
            "Для питання з множинним вибором ('multiple') необхідно передати "
            "correct_option_indices щонайменше з 2 індексів; "
            "для однієї відповіді оберіть тип 'single'."
        )
    if correct_option_index is None:
        raise ValueError(
            "Необхідно вказати correct_option_index або correct_option_indices."
        )
    if correct_option_index < 0 or correct_option_index >= options_count:
        raise ValueError(
            "Індекс правильної відповіді виходить за межі списку варіантів."
        )
    return int(correct_option_index), [int(correct_option_index)]


def coerce_quiz_question_type(raw_type: str) -> QuizQuestionType:
    """Перетворює збережене в БД значення question_type у типізований Literal."""
    if raw_type == "multiple":
        return "multiple"
    return "single"


def calculate_practical_score_breakdown(
    max_score: Decimal | float,
    rule_points: Sequence[Decimal | float],
) -> tuple[Decimal, Decimal]:
    """Обчислює auto_max_score (сума правил) та manual_bonus_max (резерв викладача)."""
    max_score_dec = Decimal(str(max_score)).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP,
    )
    auto_max = sum(
        (Decimal(str(point)) for point in rule_points),
        Decimal("0.00"),
    ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    manual_bonus = max(Decimal("0.00"), max_score_dec - auto_max).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP,
    )
    return auto_max, manual_bonus


class QuizQuestionCreate(BaseModel):
    """Схема створення тестового питання для допуску до практичної роботи."""

    model_config = ConfigDict(extra="forbid")

    question_text: str = Field(..., min_length=1)
    options: list[str] = Field(..., min_length=2)
    question_type: QuizQuestionType = "single"
    correct_option_index: int | None = Field(default=None, ge=0)
    correct_option_indices: list[int] | None = None

    @field_validator("question_text", mode="after")
    @classmethod
    def _validate_question_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Текст тестового питання не може бути порожнім.")
        return cleaned

    @field_validator("options", mode="after")
    @classmethod
    def _validate_options(cls, value: list[str]) -> list[str]:
        cleaned = [option.strip() for option in value]
        if len(cleaned) < 2 or any(not option for option in cleaned):
            raise ValueError(
                "Необхідно вказати щонайменше 2 непорожні варіанти відповіді."
            )
        return cleaned

    @model_validator(mode="after")
    def _validate_and_normalize_correct_options(self) -> "QuizQuestionCreate":
        primary_idx, normalized_indices = normalize_quiz_correct_options(
            question_type=self.question_type,
            options_count=len(self.options),
            correct_option_index=self.correct_option_index,
            correct_option_indices=self.correct_option_indices,
        )
        self.correct_option_index = primary_idx
        self.correct_option_indices = normalized_indices
        return self


class QuizQuestionUpdate(BaseModel):
    """Схема редагування існуючого тестового питання зі збереженням id та order_index."""

    model_config = ConfigDict(extra="forbid")

    question_text: str | None = Field(default=None, min_length=1)
    options: list[str] | None = Field(default=None, min_length=2)
    question_type: QuizQuestionType | None = None
    correct_option_index: int | None = Field(default=None, ge=0)
    correct_option_indices: list[int] | None = None

    @field_validator("question_text", mode="after")
    @classmethod
    def _validate_question_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Текст тестового питання не може бути порожнім.")
        return cleaned

    @field_validator("options", mode="after")
    @classmethod
    def _validate_options(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        cleaned = [option.strip() for option in value]
        if len(cleaned) < 2 or any(not option for option in cleaned):
            raise ValueError(
                "Необхідно вказати щонайменше 2 непорожні варіанти відповіді."
            )
        return cleaned

    @field_validator("correct_option_indices", mode="after")
    @classmethod
    def _validate_correct_option_indices(
        cls,
        value: list[int] | None,
    ) -> list[int] | None:
        if value is None:
            return None
        if len(value) == 0:
            raise ValueError("Необхідно вказати щонайменше одну правильну відповідь.")
        if any(idx < 0 for idx in value):
            raise ValueError("Індекси правильних відповідей не можуть бути від'ємними.")
        return sorted({int(idx) for idx in value})

    @model_validator(mode="after")
    def _validate_correct_option_index(self) -> "QuizQuestionUpdate":
        if (
            self.options is not None
            and self.correct_option_index is not None
            and self.correct_option_index >= len(self.options)
        ):
            raise ValueError(
                "Індекс правильної відповіді виходить за межі списку варіантів."
            )
        if (
            self.options is not None
            and self.correct_option_indices is not None
            and any(idx >= len(self.options) for idx in self.correct_option_indices)
        ):
            raise ValueError(
                "Індекс правильної відповіді виходить за межі списку варіантів."
            )
        if self.question_type == "single" and self.correct_option_indices is not None:
            if len(self.correct_option_indices) != 1:
                raise ValueError(
                    "Для питання типу 'single' необхідно вказати рівно одну правильну відповідь."
                )
            if (
                self.correct_option_index is not None
                and self.correct_option_indices[0] != self.correct_option_index
            ):
                raise ValueError(
                    "correct_option_index не узгоджується з correct_option_indices."
                )
        if (
            self.question_type == "multiple"
            and self.correct_option_indices is not None
            and len(self.correct_option_indices) < 2
        ):
            raise ValueError(
                "Для питання з множинним вибором ('multiple') необхідно вказати щонайменше "
                "2 правильні відповіді; для однієї відповіді оберіть тип 'single'."
            )
        return self


class QuizQuestionRead(BaseModel):
    """Публічне представлення питання тесту-допуску для студента (без правильних відповідей)."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module_id: uuid.UUID
    question_text: str
    options: list[str]
    question_type: QuizQuestionType = "single"


QuizQuestionStudentRead = QuizQuestionRead


class QuizQuestionTeacherRead(QuizQuestionRead):
    """Повне представлення тестового питання для викладача з індексами правильних відповідей."""

    correct_option_index: int = Field(..., ge=0)
    correct_option_indices: list[int] = Field(default_factory=list)


class QuizAnswerItem(BaseModel):
    """Вибрана студентом відповідь на одне питання тесту-допуску."""

    model_config = ConfigDict(extra="forbid")

    question_id: uuid.UUID
    selected_option_index: int | None = Field(default=None, ge=0)
    selected_option_indices: list[int] | None = None

    @model_validator(mode="after")
    def _validate_and_normalize_selected_options(self) -> "QuizAnswerItem":
        if self.selected_option_indices is not None:
            if len(self.selected_option_indices) == 0:
                raise ValueError(
                    "Необхідно обрати щонайменше один варіант відповіді."
                )
            if any(idx < 0 for idx in self.selected_option_indices):
                raise ValueError(
                    "Індекси обраних варіантів відповіді не можуть бути від'ємними."
                )
            normalized = sorted({int(idx) for idx in self.selected_option_indices})
            if (
                self.selected_option_index is not None
                and self.selected_option_index not in normalized
            ):
                raise ValueError(
                    "selected_option_index не узгоджується зі списком selected_option_indices."
                )
            self.selected_option_indices = normalized
            self.selected_option_index = normalized[0]
            return self

        if self.selected_option_index is not None:
            self.selected_option_indices = [int(self.selected_option_index)]
            return self

        raise ValueError(
            "Необхідно передати selected_option_index або непорожній "
            "список selected_option_indices."
        )


QuizAnswerSubmit = QuizAnswerItem


class QuizSubmitRequest(BaseModel):
    """Запит студента на перевірку відповідей тесту-допуску модуля."""

    model_config = ConfigDict(extra="forbid")

    answers: list[QuizAnswerItem] = Field(..., min_length=1)


class QuizSubmitResponse(BaseModel):
    """Результат проходження студентом тесту-допуску та статус розблокування практичної."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module_id: uuid.UUID
    score_percent: float = Field(..., ge=0.0, le=100.0)
    passed: bool
    correct_count: int = Field(..., ge=0)
    total_questions: int = Field(..., ge=0)
    practical_unlocked: bool
    attempted_at: datetime
    retry_after_seconds: int = Field(default=0, ge=0)


class PracticalVariant(BaseModel):
    """Опис індивідуального варіанта завдання практичної роботи."""

    model_config = ConfigDict(extra="forbid")

    variant_number: int = Field(..., ge=1)
    title: str = Field(..., min_length=1)
    task_description: str = Field(..., min_length=1)
    parameters: dict[str, object] = Field(default_factory=dict)


class PracticalCreate(BaseModel):
    """Схема створення або повного оновлення практичної роботи модуля викладачем."""

    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=1, max_length=255)
    instructions: str = Field(..., min_length=1)
    format_type: PracticalFormat
    max_score: Decimal = Field(default=Decimal("12.00"), gt=Decimal("0"))
    variants: list[PracticalVariant] = Field(default_factory=list)
    grading_rules: list[GradingRule] = Field(default_factory=list)


class PracticalUpdate(BaseModel):
    """Схема часткового оновлення методичних вказівок та параметрів практичної роботи."""

    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=255)
    instructions: str | None = Field(default=None, min_length=1)
    format_type: PracticalFormat | None = None
    max_score: Decimal | None = Field(default=None, gt=Decimal("0"))
    variants: list[PracticalVariant] | None = None
    grading_rules: list[GradingRule] | None = None
    needs_rules_review: bool | None = None


class StudentDeadlineInfoRead(BaseModel):
    """Обчислений стан дедлайнів, ліміту спроб та блокування перездачі для студента."""

    model_config = ConfigDict(extra="forbid")

    available_from: datetime | None = None
    due_date: datetime | None = None
    hard_deadline: datetime | None = None
    max_attempts: int | None = Field(default=None, ge=1)
    attempts_used: int = Field(default=0, ge=0)
    is_resubmission_locked: bool = False
    can_submit: bool = True
    status: PracticalDeadlineStatus = "open"
    status_message: str | None = None


class GroupPracticalDeadlineItemRead(BaseModel):
    """Налаштування часових вікон та ліміту спроб практичної роботи для академічної групи."""

    model_config = ConfigDict(extra="forbid")

    practical_id: uuid.UUID
    module_order_index: int = Field(..., ge=1)
    module_title: str
    practical_title: str
    available_from: datetime | None = None
    due_date: datetime | None = None
    hard_deadline: datetime | None = None
    max_attempts: int | None = Field(default=None, ge=1)


class GroupPracticalDeadlineUpsertItem(BaseModel):
    """Елемент пакетного оновлення дедлайнів практичної роботи для академічної групи."""

    model_config = ConfigDict(extra="forbid")

    practical_id: uuid.UUID
    available_from: datetime | None = None
    due_date: datetime | None = None
    hard_deadline: datetime | None = None
    max_attempts: int | None = Field(default=None, ge=1)

    @model_validator(mode="after")
    def _normalize_and_validate_chronology(self) -> "GroupPracticalDeadlineUpsertItem":
        self.available_from = _normalize_optional_utc(self.available_from)
        self.due_date = _normalize_optional_utc(self.due_date)
        self.hard_deadline = _normalize_optional_utc(self.hard_deadline)

        if (
            self.available_from is not None
            and self.due_date is not None
            and self.available_from > self.due_date
        ):
            raise ValueError(
                "Дата відкриття не може бути пізнішою за м'який дедлайн."
            )
        if (
            self.due_date is not None
            and self.hard_deadline is not None
            and self.due_date > self.hard_deadline
        ):
            raise ValueError(
                "М'який дедлайн не може бути пізнішим за жорстке закриття."
            )
        if (
            self.available_from is not None
            and self.hard_deadline is not None
            and self.available_from > self.hard_deadline
        ):
            raise ValueError(
                "Дата відкриття не може бути пізнішою за жорстке закриття."
            )
        return self


class GroupPracticalDeadlinesUpdateRequest(BaseModel):
    """Пакетний запит на оновлення дедлайнів практичних робіт курсу для академічної групи."""

    model_config = ConfigDict(extra="forbid")

    deadlines: list[GroupPracticalDeadlineUpsertItem] = Field(default_factory=list)

    @model_validator(mode="after")
    def _validate_unique_practicals(self) -> "GroupPracticalDeadlinesUpdateRequest":
        seen_ids: set[uuid.UUID] = set()
        for item in self.deadlines:
            if item.practical_id in seen_ids:
                raise ValueError(
                    "Список дедлайнів містить дублікати practical_id."
                )
            seen_ids.add(item.practical_id)
        return self


class GradingCriterionPreviewRead(BaseModel):
    """Публічний опис окремого критерію автоперевірки для студента (без сирих target/expected)."""

    model_config = ConfigDict(extra="forbid")

    id: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    weight_points: Decimal = Field(..., gt=Decimal("0"))

    @field_serializer("weight_points", when_used="json")
    def _serialize_weight_points(self, value: Decimal) -> float:
        """Серіалізує вагу критерію як JSON-число для коректного відображення на фронтенді."""
        return round(float(value), 2)


class PracticalSummaryRead(BaseModel):
    """Стисла інформація про практичну роботу в контексті навчального модуля."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module_id: uuid.UUID
    title: str
    instructions: str | None = None
    format_type: PracticalFormat
    max_score: float = Field(..., gt=0.0)
    auto_max_score: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    manual_bonus_max: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    is_unlocked: bool = False
    best_score: float | None = None
    needs_rules_review: bool = False
    has_template_file: bool = False
    template_file_name: str | None = None
    assigned_variant_number: int = Field(default=1, ge=1)
    total_variants: int = Field(default=1, ge=1)
    variant: PracticalVariant | None = None
    grading_criteria: list[GradingCriterionPreviewRead] = Field(default_factory=list)
    deadline_info: StudentDeadlineInfoRead | None = None

    @model_validator(mode="after")
    def _populate_score_breakdown(self) -> "PracticalSummaryRead":
        auto_max, manual_bonus = calculate_practical_score_breakdown(
            self.max_score,
            [item.weight_points for item in self.grading_criteria],
        )
        self.auto_max_score = auto_max
        self.manual_bonus_max = manual_bonus
        return self

    @field_serializer("auto_max_score", "manual_bonus_max", when_used="json")
    def _serialize_score_breakdown(self, value: Decimal) -> float:
        return round(float(value), 2)


class PracticalStudentRead(BaseModel):
    """Повні умови практичної роботи з розрахованим індивідуальним варіантом студента."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module_id: uuid.UUID
    title: str
    instructions: str
    format_type: PracticalFormat
    max_score: float = Field(..., gt=0.0)
    auto_max_score: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    manual_bonus_max: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    needs_rules_review: bool = False
    has_template_file: bool = False
    template_file_name: str | None = None
    variant_index: int = Field(..., ge=0)
    variant_number: int = Field(..., ge=1)
    total_variants: int = Field(default=1, ge=1)
    variant: PracticalVariant
    grading_criteria: list[GradingCriterionPreviewRead] = Field(default_factory=list)
    deadline_info: StudentDeadlineInfoRead | None = None

    @model_validator(mode="after")
    def _populate_score_breakdown(self) -> "PracticalStudentRead":
        auto_max, manual_bonus = calculate_practical_score_breakdown(
            self.max_score,
            [item.weight_points for item in self.grading_criteria],
        )
        self.auto_max_score = auto_max
        self.manual_bonus_max = manual_bonus
        return self

    @field_serializer("auto_max_score", "manual_bonus_max", when_used="json")
    def _serialize_score_breakdown(self, value: Decimal) -> float:
        return round(float(value), 2)


class PracticalTeacherRead(BaseModel):
    """Повне представлення практичної роботи для викладача з усіма варіантами та правилами."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    module_id: uuid.UUID
    title: str
    instructions: str
    format_type: PracticalFormat
    max_score: float = Field(..., gt=0.0)
    auto_max_score: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    manual_bonus_max: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0"))
    needs_rules_review: bool = False
    has_template_file: bool = False
    template_file_name: str | None = None
    variants: list[PracticalVariant] = Field(default_factory=list)
    grading_rules: list[GradingRule] = Field(default_factory=list)

    @model_validator(mode="after")
    def _populate_score_breakdown(self) -> "PracticalTeacherRead":
        auto_max, manual_bonus = calculate_practical_score_breakdown(
            self.max_score,
            [rule.points for rule in self.grading_rules],
        )
        self.auto_max_score = auto_max
        self.manual_bonus_max = manual_bonus
        return self

    @field_serializer("auto_max_score", "manual_bonus_max", when_used="json")
    def _serialize_score_breakdown(self, value: Decimal) -> float:
        return round(float(value), 2)


class ModuleCreate(BaseModel):
    """Схема створення навчального модуля (теми) в межах курсу."""

    model_config = ConfigDict(extra="forbid")

    order_index: int = Field(..., ge=1)
    title: str = Field(..., min_length=1, max_length=255)
    lecture_content: str = Field(..., min_length=1)
    quiz_sample_size: int | None = Field(default=None, ge=1)


class ModuleUpdate(BaseModel):
    """Схема оновлення навчального модуля викладачем."""

    model_config = ConfigDict(extra="forbid")

    order_index: int | None = Field(default=None, ge=1)
    title: str | None = Field(default=None, min_length=1, max_length=255)
    lecture_content: str | None = Field(default=None, min_length=1)
    quiz_sample_size: int | None = Field(default=None, ge=1)


class ModuleReorderRequest(BaseModel):
    """Запит на перестановку порядку всіх модулів навчального курсу."""

    model_config = ConfigDict(extra="forbid")

    module_ids: list[uuid.UUID]


class CourseMediaUploadRead(BaseModel):
    """Результат безпечного завантаження растрової ілюстрації для лекцій курсу."""

    model_config = ConfigDict(extra="forbid")

    url: str
    markdown: str
    filename: str
    size_bytes: int = Field(..., ge=1)


class ModuleSummaryRead(BaseModel):
    """Елемент списку модулів курсу зі статусом проходження для поточного студента."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    course_id: uuid.UUID
    order_index: int
    title: str
    quiz_sample_size: int | None = Field(default=None, ge=1)
    quiz_passed: bool = False
    best_quiz_score: float | None = None
    practical_id: uuid.UUID | None = None
    practical_format: PracticalFormat | None = None
    practical_score: float | None = None
    practical_max_score: float | None = None
    practical_needs_rules_review: bool = False
    deadline_info: StudentDeadlineInfoRead | None = None


class ModuleDetailRead(BaseModel):
    """Детальне представлення модуля: текст лекції, питання тесту-допуску та практична."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    course_id: uuid.UUID
    order_index: int
    title: str
    lecture_content: str
    quiz_sample_size: int | None = Field(default=None, ge=1)
    total_quiz_questions_count: int = Field(default=0, ge=0)
    quiz_questions: list[QuizQuestionRead] = Field(default_factory=list)
    quiz_passed: bool = False
    best_quiz_score: float | None = None
    quiz_cooldown_remaining_seconds: int = Field(default=0, ge=0)
    practical_unlocked: bool = False
    practical: PracticalSummaryRead | None = None


class CourseCreate(BaseModel):
    """Схема створення нового курсу викладачем."""

    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=1, max_length=255)
    slug: CourseSlug
    description: str = Field(..., min_length=1)


class CourseUpdate(BaseModel):
    """Схема редагування курсу викладачем або адміністратором."""

    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = Field(default=None, min_length=1)
    teacher_id: uuid.UUID | None = None


class CourseRead(BaseModel):
    """Представлення курсу з переліком модулів та відсотком прогресу студента."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    slug: CourseSlug
    description: str
    teacher_id: uuid.UUID
    total_modules: int = Field(default=0, ge=0)
    completed_modules: int = Field(default=0, ge=0)
    progress_percent: float = Field(default=0.0, ge=0.0, le=100.0)
    modules: list[ModuleSummaryRead] = Field(default_factory=list)
