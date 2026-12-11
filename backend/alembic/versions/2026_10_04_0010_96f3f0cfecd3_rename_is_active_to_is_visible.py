"""rename is_active to is_visible

Revision ID: 96f3f0cfecd3
Revises: ffebecc6862c
Create Date: 2026-10-04 00:10:00.000000

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "96f3f0cfecd3"
down_revision: Union[str, Sequence[str], None] = "ffebecc6862c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	# "is_active" подразумевает более широкий статус включения/выключения; реальный смысл
	# этого поля у марки/коллекции/товара — показывать ли их в каталоге магазина.
	op.alter_column("brands", "is_active", new_column_name="is_visible")
	op.alter_column("collections", "is_active", new_column_name="is_visible")
	op.alter_column("products", "is_active", new_column_name="is_visible")


def downgrade() -> None:
	"""Downgrade schema."""
	op.alter_column("products", "is_visible", new_column_name="is_active")
	op.alter_column("collections", "is_visible", new_column_name="is_active")
	op.alter_column("brands", "is_visible", new_column_name="is_active")
