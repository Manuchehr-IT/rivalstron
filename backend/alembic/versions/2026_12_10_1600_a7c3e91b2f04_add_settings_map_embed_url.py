"""add settings map_embed_url

Revision ID: a7c3e91b2f04
Revises: d5252b1e1484
Create Date: 2026-12-10 16:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "a7c3e91b2f04"
down_revision: Union[str, Sequence[str], None] = "d5252b1e1484"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	op.add_column("settings", sa.Column("map_embed_url", sa.String(), nullable=True))


def downgrade() -> None:
	"""Downgrade schema."""
	op.drop_column("settings", "map_embed_url")
