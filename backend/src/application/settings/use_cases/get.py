from src.application.settings.dtos import SettingsDTO
from src.application.settings.mappers import SettingsMapper
from src.infrastructure.database import UnitOfWork


class GetSettings:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self) -> SettingsDTO:
		async with self.uow:
			settings = await self.uow.settings.get()
			return SettingsMapper.to_dto(settings)
