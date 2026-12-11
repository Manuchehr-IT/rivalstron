"""scope product name uniqueness to brand

Revision ID: 85bb58f53974
Revises: 96f3f0cfecd3
Create Date: 2026-10-04 21:30:00.000000

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "85bb58f53974"
down_revision: Union[str, Sequence[str], None] = "96f3f0cfecd3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	# Было глобально уникально по name — строже, чем нужно; разные марки не могли иметь
	# одноимённые товары. Ослабление до (brand_id, name) безопасно: ни одна существующая
	# запись не может нарушить новое, менее строгое ограничение.
	op.drop_constraint("uq_product_name", "products", type_="unique")
	op.create_unique_constraint("uq_product_brand_name", "products", ["brand_id", "name"])


def downgrade() -> None:
	"""Downgrade schema."""
	op.drop_constraint("uq_product_brand_name", "products", type_="unique")
	op.create_unique_constraint("uq_product_name", "products", ["name"])
