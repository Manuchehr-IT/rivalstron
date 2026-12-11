from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import and_, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from src.domain.session.entities import Session
from src.domain.session.exceptions import SessionNotFoundError
from src.infrastructure.database.mappers.session import SessionMapper
from src.infrastructure.database.models import SessionModel


class SessionRepository:
	def __init__(self, session: AsyncSession):
		self.session = session

	async def create(self, entity: Session) -> None:
		self.session.add(SessionMapper.to_model(entity))
		await self.session.flush()

	async def get(self, id: UUID) -> Session | None:
		model = await self.session.get(SessionModel, id)
		return SessionMapper.to_domain(model) if model else None

	async def get_by_token_hash_for_update(self, refresh_token_hash: str) -> Session | None:
		"""Блокирует (SELECT ... FOR UPDATE) сессию, которой принадлежит этот хеш refresh-токена —
		конкурентный refresh() с тем же токеном ждёт коммита/отката этой транзакции. Также matчит
		предыдущий хеш, пока не истёк его grace-период (Session.rotate()) — запрос, потерявший
		ответ предыдущей ротации (перезагрузка страницы, вторая вкладка), находит ту же сессию
		вместо ошибки невалидного токена."""
		stmt = (
			select(SessionModel)
			.where(
				or_(
					SessionModel.refresh_token_hash == refresh_token_hash,
					and_(
						SessionModel.previous_refresh_token_hash == refresh_token_hash,
						SessionModel.previous_token_valid_until > datetime.now(UTC),
					),
				)
			)
			.with_for_update()
		)
		model = (await self.session.execute(stmt)).scalar_one_or_none()
		return SessionMapper.to_domain(model) if model else None

	async def get_by_id_for_update(self, id: UUID) -> Session:
		stmt = select(SessionModel).where(SessionModel.id == id).with_for_update()
		model = (await self.session.execute(stmt)).scalar_one_or_none()
		if not model:
			raise SessionNotFoundError(id=str(id))
		return SessionMapper.to_domain(model)

	async def list_active(self) -> list[Session]:
		stmt = (
			select(SessionModel)
			.where(SessionModel.revoked_at.is_(None))
			.order_by(SessionModel.last_used_at.desc())
		)
		models = (await self.session.execute(stmt)).scalars().all()
		return [SessionMapper.to_domain(model) for model in models]

	async def update(self, entity: Session) -> None:
		model = await self.session.get_one(SessionModel, entity.id)
		SessionMapper.update_model(model, entity)
		await self.session.flush()

	async def revoke_all_except(self, except_id: UUID | None) -> None:
		stmt = update(SessionModel).where(SessionModel.revoked_at.is_(None))
		if except_id is not None:
			stmt = stmt.where(SessionModel.id != except_id)
		await self.session.execute(stmt.values(revoked_at=datetime.now(UTC)))
		await self.session.flush()
