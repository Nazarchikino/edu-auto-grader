"""add_group_course_assignments_deadlines_and_submission_lock

Revision ID: 0008_group_courses_deadlines
Revises: 0007_quiz_multi_and_sample
Create Date: 2026-12-01 23:10:00.000000
"""

import uuid
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0008_group_courses_deadlines"
down_revision: str | None = "0007_quiz_multi_and_sample"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Додає призначення курсів групам, групові дедлайни та прапорці запізнення/блокування."""
    op.create_table(
        "group_course_assignments",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("group_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("course_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column(
            "assigned_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["group_id"],
            ["academic_groups.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["course_id"],
            ["courses.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "group_id",
            "course_id",
            name="uq_group_course_assignment",
        ),
    )
    op.create_index(
        op.f("ix_group_course_assignments_group_id"),
        "group_course_assignments",
        ["group_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_group_course_assignments_course_id"),
        "group_course_assignments",
        ["course_id"],
        unique=False,
    )

    op.create_table(
        "group_practical_deadlines",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("group_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("practical_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("available_from", sa.DateTime(timezone=True), nullable=True),
        sa.Column("due_date", sa.DateTime(timezone=True), nullable=True),
        sa.Column("hard_deadline", sa.DateTime(timezone=True), nullable=True),
        sa.Column("max_attempts", sa.Integer(), nullable=True),
        sa.CheckConstraint(
            "max_attempts IS NULL OR max_attempts >= 1",
            name="ck_gpd_max_attempts_pos",
        ),
        sa.ForeignKeyConstraint(
            ["group_id"],
            ["academic_groups.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["practical_id"],
            ["practicals.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "group_id",
            "practical_id",
            name="uq_group_practical_deadline",
        ),
    )
    op.create_index(
        op.f("ix_group_practical_deadlines_group_id"),
        "group_practical_deadlines",
        ["group_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_group_practical_deadlines_practical_id"),
        "group_practical_deadlines",
        ["practical_id"],
        unique=False,
    )

    op.add_column(
        "submissions",
        sa.Column(
            "is_late",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
    )
    op.add_column(
        "submissions",
        sa.Column(
            "is_resubmission_locked",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
    )

    # Безпечний backfill: призначаємо всі наявні курси всім наявним групам,
    # щоб існуючі групи на dev/prod не втратили доступ після оновлення.
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute(
            sa.text(
                "INSERT INTO group_course_assignments (id, group_id, course_id, assigned_at) "
                "SELECT gen_random_uuid(), g.id, c.id, now() "
                "FROM academic_groups AS g "
                "CROSS JOIN courses AS c "
                "ON CONFLICT (group_id, course_id) DO NOTHING"
            )
        )
    else:
        pairs = bind.execute(
            sa.text(
                "SELECT g.id, c.id "
                "FROM academic_groups AS g "
                "CROSS JOIN courses AS c"
            )
        ).all()
        for group_id_val, course_id_val in pairs:
            bind.execute(
                sa.text(
                    "INSERT OR IGNORE INTO group_course_assignments "
                    "(id, group_id, course_id, assigned_at) "
                    "VALUES (:id, :group_id, :course_id, CURRENT_TIMESTAMP)"
                ),
                {
                    "id": uuid.uuid4().hex,
                    "group_id": group_id_val,
                    "course_id": course_id_val,
                },
            )


def downgrade() -> None:
    """Симетрично видаляє прапорці здач, групові дедлайни та призначення курсів групам."""
    op.drop_column("submissions", "is_resubmission_locked")
    op.drop_column("submissions", "is_late")

    op.drop_index(
        op.f("ix_group_practical_deadlines_practical_id"),
        table_name="group_practical_deadlines",
    )
    op.drop_index(
        op.f("ix_group_practical_deadlines_group_id"),
        table_name="group_practical_deadlines",
    )
    op.drop_table("group_practical_deadlines")

    op.drop_index(
        op.f("ix_group_course_assignments_course_id"),
        table_name="group_course_assignments",
    )
    op.drop_index(
        op.f("ix_group_course_assignments_group_id"),
        table_name="group_course_assignments",
    )
    op.drop_table("group_course_assignments")
