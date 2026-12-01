"""add_quiz_multiple_choice_and_module_sample_size

Revision ID: 0007_quiz_multi_and_sample
Revises: 0006_practical_template_file
Create Date: 2026-12-01 22:25:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0007_quiz_multi_and_sample"
down_revision: str | None = "0006_practical_template_file"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Додає quiz_sample_size у modules та question_type/correct_option_indices у quiz_questions."""
    op.add_column(
        "modules",
        sa.Column(
            "quiz_sample_size",
            sa.Integer(),
            nullable=True,
        ),
    )
    op.create_check_constraint(
        "ck_modules_quiz_sample_size_positive",
        "modules",
        "quiz_sample_size IS NULL OR quiz_sample_size >= 1",
    )

    op.add_column(
        "quiz_questions",
        sa.Column(
            "question_type",
            sa.String(length=20),
            nullable=False,
            server_default="single",
        ),
    )
    op.create_check_constraint(
        "ck_quiz_questions_question_type_valid",
        "quiz_questions",
        "question_type IN ('single', 'multiple')",
    )
    op.add_column(
        "quiz_questions",
        sa.Column(
            "correct_option_indices",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
        ),
    )
    op.execute(
        sa.text(
            "UPDATE quiz_questions "
            "SET correct_option_indices = jsonb_build_array(correct_option_index)"
        )
    )


def downgrade() -> None:
    """Симетрично видаляє поля множинного вибору тесту та розмір вибірки модуля."""
    op.drop_column("quiz_questions", "correct_option_indices")
    op.drop_constraint(
        "ck_quiz_questions_question_type_valid",
        "quiz_questions",
        type_="check",
    )
    op.drop_column("quiz_questions", "question_type")
    op.drop_constraint(
        "ck_modules_quiz_sample_size_positive",
        "modules",
        type_="check",
    )
    op.drop_column("modules", "quiz_sample_size")
