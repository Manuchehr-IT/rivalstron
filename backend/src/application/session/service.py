import secrets
from datetime import timedelta
from uuid import UUID

from src.domain.session.entities import Session
from src.domain.session.exceptions import InvalidSessionError
from src.infrastructure.database import UnitOfWork
from src.infrastructure.security.hasher import Hasher


class SessionService:
	"""Сервис сессий/refresh-токенов. Не открывает свою транзакцию — методы вызываются изнутри
	`async with uow:` блока вызывающего use case."""

	# Сколько времени только что вытесненный ротацией хеш refresh-токена ещё резолвится в сессию —
	# см. Session.rotate(). Достаточно, чтобы пережить перезагрузку страницы/вторую вкладку,
	# гонящуюся за той же ротацией, но достаточно коротко, чтобы утёкший старый токен был
	# бесполезен долго.
	REFRESH_GRACE_PERIOD = timedelta(seconds=30)

	def __init__(self, uow: UnitOfWork, hasher: Hasher):
		self.uow = uow
		self.hasher = hasher

	async def create(self, user_agent: str | None, ip_address: str | None, ttl: timedelta) -> tuple[Session, str]:
		raw_token = secrets.token_urlsafe(32)
		session = Session.create(
			refresh_token_hash=self.hasher.hash_code(raw_token),
			user_agent=user_agent,
			ip_address=ip_address,
			ttl=ttl,
		)
		await self.uow.sessions.create(session)
		return session, raw_token

	async def refresh(self, raw_token: str, ttl: timedelta) -> tuple[Session, str]:
		session = await self.uow.sessions.get_by_token_hash_for_update(self.hasher.hash_code(raw_token))
		if not session or session.is_revoked or session.is_expired:
			raise InvalidSessionError()

		new_raw_token = secrets.token_urlsafe(32)
		session.rotate(self.hasher.hash_code(new_raw_token), ttl, self.REFRESH_GRACE_PERIOD)
		await self.uow.sessions.update(session)
		return session, new_raw_token

	async def revoke_by_token(self, raw_token: str) -> None:
		"""Best-effort — используется в logout: неизвестный или уже отозванный токен — не ошибка,
		а no-op, так что клиент всегда может безопасно вызвать logout независимо от состояния
		своих токенов."""
		session = await self.uow.sessions.get_by_token_hash_for_update(self.hasher.hash_code(raw_token))
		if session and not session.is_revoked:
			session.revoke()
			await self.uow.sessions.update(session)

	async def revoke(self, session_id: UUID) -> None:
		session = await self.uow.sessions.get_by_id_for_update(session_id)
		session.revoke()
		await self.uow.sessions.update(session)

	async def revoke_all(self, except_id: UUID | None = None) -> None:
		await self.uow.sessions.revoke_all_except(except_id)

	async def list_active(self) -> list[Session]:
		return await self.uow.sessions.list_active()
