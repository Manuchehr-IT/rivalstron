from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Self
from uuid import UUID, uuid4


@dataclass
class Session:
	id: UUID
	refresh_token_hash: str
	# Хеш предыдущего refresh-токена, ещё валидный `grace_period` после ротации — см. rotate().
	# Ничего не обнуляет его сразу: именно проверка previous_token_valid_until в
	# get_by_token_hash_for_update перестаёт его принимать, поле специально остаётся "протухшим".
	previous_refresh_token_hash: str | None
	previous_token_valid_until: datetime | None
	user_agent: str | None
	ip_address: str | None
	last_used_at: datetime
	expires_at: datetime
	revoked_at: datetime | None
	created_at: datetime

	@property
	def is_revoked(self) -> bool:
		return self.revoked_at is not None

	@property
	def is_expired(self) -> bool:
		return datetime.now(UTC) >= self.expires_at

	@classmethod
	def create(cls, refresh_token_hash: str, user_agent: str | None, ip_address: str | None, ttl: timedelta) -> Self:
		now = datetime.now(UTC)
		return cls(
			id=uuid4(),
			refresh_token_hash=refresh_token_hash,
			previous_refresh_token_hash=None,
			previous_token_valid_until=None,
			user_agent=user_agent,
			ip_address=ip_address,
			last_used_at=now,
			expires_at=now + ttl,
			revoked_at=None,
			created_at=now,
		)

	def rotate(self, refresh_token_hash: str, ttl: timedelta, grace_period: timedelta) -> None:
		"""Новое значение refresh-токена + скользящий срок жизни — `id` не меняется, поэтому claim
		`sid` в access-токене остаётся валидным на всё время жизни сессии независимо от того,
		сколько раз ротировался сам refresh-токен.

		Только что вытесненный хеш остаётся принятым ещё `grace_period`: перезагрузка страницы
		(или вторая вкладка), которая гонится с этой же ротацией, может проиграть гонку за
		обновление токена и остаться с уже инвалидированным сервером значением — без этого такой
		запрос разлогинивает пользователя, хотя сессия совершенно жива."""
		now = datetime.now(UTC)
		self.previous_refresh_token_hash = self.refresh_token_hash
		self.previous_token_valid_until = now + grace_period
		self.refresh_token_hash = refresh_token_hash
		self.last_used_at = now
		self.expires_at = now + ttl

	def revoke(self) -> None:
		self.revoked_at = datetime.now(UTC)
