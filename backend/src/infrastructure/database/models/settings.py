from typing import Any

from sqlalchemy import String, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from src.infrastructure.database import Base, IdMixin, TimestampMixin


class SettingsModel(Base, IdMixin, TimestampMixin):
	"""Singleton — в таблице всегда ровно одна строка (контакты/реквизиты магазина, общие
	для всего сайта). Фиксация единственности (известный id, lazy-создание при первом
	обращении) — забота application-слоя, который появится вместе с доменом и миграцией."""

	__tablename__ = "settings"

	phone: Mapped[str] = mapped_column(String, nullable=False)
	email: Mapped[str | None] = mapped_column(String, nullable=True)
	address: Mapped[str] = mapped_column(String, nullable=False)
	address_note: Mapped[str | None] = mapped_column(String, nullable=True)
	map_embed_url: Mapped[str | None] = mapped_column(String, nullable=True)
	images: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict, server_default=text("'{}'::jsonb"), nullable=False)
	socials: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, default=list, server_default=text("'[]'::jsonb"), nullable=False)
