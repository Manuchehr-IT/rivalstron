from datetime import datetime

from sqlalchemy import DateTime, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from src.infrastructure.database import Base, IdMixin, TimestampMixin


class SessionModel(Base, IdMixin, TimestampMixin):
	__tablename__ = "sessions"

	refresh_token_hash: Mapped[str] = mapped_column(String, nullable=False, unique=True)
	# Окно повторного использования хеша, вытесненного последней ротацией — см. Session.rotate().
	# Без уникальности: запись, ушедшая по grace-пути (get_by_token_hash_for_update), оставляет
	# previous_* устаревшим и неиспользуемым, что теоретически может совпасть с чужим свежим
	# значением — исчезающе маловероятно (32-байтный случайный токен), обычного индекса достаточно.
	previous_refresh_token_hash: Mapped[str | None] = mapped_column(String, nullable=True, index=True)
	previous_token_valid_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

	user_agent: Mapped[str | None] = mapped_column(String, nullable=True)
	ip_address: Mapped[str | None] = mapped_column(String, nullable=True)

	last_used_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
	expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
	revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

	__table_args__ = (
		# Список активных сессий всегда фильтрует по revoked_at IS NULL.
		Index("ix_sessions_active", "revoked_at"),
	)
