"""Add soft delete column to jobs.

Revision ID: 20261201_0001
Revises: 20261128_0001
"""

import sqlalchemy as sa
from alembic import op

revision = "20261201_0001"
down_revision = "20261128_0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("jobs", sa.Column("deleted_at", sa.DateTime(timezone=True)))
    op.create_index("ix_jobs_user_id_deleted_at", "jobs", ["user_id", "deleted_at"])


def downgrade() -> None:
    op.drop_index("ix_jobs_user_id_deleted_at", table_name="jobs")
    op.drop_column("jobs", "deleted_at")
