"""add settings images

Revision ID: b8d4f02c3a15
Revises: a7c3e91b2f04
Create Date: 2026-12-10 17:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "b8d4f02c3a15"
down_revision: Union[str, Sequence[str], None] = "a7c3e91b2f04"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	op.add_column(
		"settings",
		sa.Column("images", postgresql.JSONB(astext_type=sa.Text()), server_default="{}", nullable=False),
	)


def downgrade() -> None:
	"""Downgrade schema."""
	op.drop_column("settings", "images")
