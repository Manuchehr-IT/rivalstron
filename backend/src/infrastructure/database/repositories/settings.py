from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.domain.settings.entities import Settings
from src.domain.settings.exceptions import SettingsNotFoundError
from src.infrastructure.database.mappers.settings import SettingsMapper
from src.infrastructure.database.models import SettingsModel


class SettingsRepository:
	"""Singleton — в таблице ровно одна строка (посеяна миграцией), поэтому здесь нет
	add()/delete()/list(), только get() и update() этой единственной записи."""

	def __init__(self, session: AsyncSession):
		self.session = session

	async def get(self) -> Settings:
		result = await self.session.execute(select(SettingsModel).limit(1))
		model = result.scalar_one_or_none()
		if not model:
			raise SettingsNotFoundError()
		return SettingsMapper.to_domain(model)

	async def update(self, settings: Settings) -> None:
		result = await self.session.execute(select(SettingsModel).where(SettingsModel.id == settings.id))
		model = result.scalar_one_or_none()
		if not model:
			raise SettingsNotFoundError()
		model.phone = settings.phone
		model.email = settings.email
		model.address = settings.address
		model.address_note = settings.address_note
		model.map_embed_url = settings.map_embed_url
		model.socials = [{"name": s.name, "href": s.href} for s in settings.socials]
		model.images = dict(settings.images)
		model.updated_at = settings.updated_at
		await self.session.flush()
