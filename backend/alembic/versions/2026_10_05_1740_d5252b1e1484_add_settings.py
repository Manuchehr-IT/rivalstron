"""add settings

Revision ID: d5252b1e1484
Revises: 85bb58f53974
Create Date: 2026-10-05 17:40:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "d5252b1e1484"
down_revision: Union[str, Sequence[str], None] = "85bb58f53974"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
	"""Upgrade schema."""
	op.create_table(
		"settings",
		sa.Column("phone", sa.String(), nullable=False),
		sa.Column("email", sa.String(), nullable=True),
		sa.Column("address", sa.String(), nullable=False),
		sa.Column("address_note", sa.String(), nullable=True),
		sa.Column("socials", postgresql.JSONB(astext_type=sa.Text()), server_default="[]", nullable=False),
		sa.Column("id", sa.UUID(), server_default=sa.text("gen_random_uuid()"), nullable=False),
		sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
		sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
		sa.PrimaryKeyConstraint("id"),
	)

	# Singleton: сразу сеем единственную строку, чтобы SettingsRepository.get() (SELECT ... LIMIT 1)
	# никогда не натыкался на пустую таблицу. Значения — те же плейсхолдеры, что были
	# захардкожены в frontend/shop/src/lib/site-info.ts и в наброске админки.
	op.execute(
		"""
		INSERT INTO settings (phone, email, address, address_note, socials)
		VALUES (
			'+966598931654',
			'info@rivalstron.com',
			'4148 industrial city, 7422, Al Madinah Al Munawwarah, Saudi Arabia',
			'Al-Qimmah Al-Sadiqah for trading',
			'[
				{"name": "Telegram", "href": "https://t.me/"},
				{"name": "Instagram", "href": "https://instagram.com/"},
				{"name": "WhatsApp", "href": "https://wa.me/"}
			]'::jsonb
		)
		"""
	)


def downgrade() -> None:
	"""Downgrade schema."""
	op.drop_table("settings")
