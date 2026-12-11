"""replace sort_order with priority

Revision ID: ffebecc6862c
Revises: 9d6f4e331d59
Create Date: 2026-10-03 18:30:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "ffebecc6862c"
down_revision: Union[str, Sequence[str], None] = "9d6f4e331d59"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	# Отказ от куратора-реордера (полная замена массива sort_order) в пользу простого поля
	# "приоритет" (выше = выше в каталоге). У связи товар-коллекция больше нет своей позиции —
	# порядок товаров внутри коллекции теперь определяется их собственным приоритетом.
	op.drop_column("collection_products", "sort_order")

	op.alter_column("brands", "sort_order", new_column_name="priority", server_default="10")
	op.alter_column("collections", "sort_order", new_column_name="priority", server_default="10")
	op.alter_column("products", "sort_order", new_column_name="priority", server_default="10")

	# Старые sort_order были последовательной позицией (0,1,2...), а не приоритетом — под новой
	# семантикой ("выше значение — выше в списке") перенос старых значений как есть дал бы
	# обратный порядок. Сбрасываем существующие записи на новый дефолт.
	op.execute("UPDATE brands SET priority = 10")
	op.execute("UPDATE collections SET priority = 10")
	op.execute("UPDATE products SET priority = 10")


def downgrade() -> None:
	"""Downgrade schema."""
	op.alter_column("products", "priority", new_column_name="sort_order", server_default="0")
	op.alter_column("collections", "priority", new_column_name="sort_order", server_default="0")
	op.alter_column("brands", "priority", new_column_name="sort_order", server_default="0")

	op.add_column("collection_products", sa.Column("sort_order", sa.Integer(), server_default="0", nullable=False))
