from src.application.settings.commands import UpdateSettingsCommand
from src.application.settings.dtos import SettingsDTO
from src.application.settings.mappers import SettingsMapper
from src.domain.settings.entities import SocialLink
from src.infrastructure.database import UnitOfWork


class UpdateSettings:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: UpdateSettingsCommand) -> SettingsDTO:
		async with self.uow:
			settings = await self.uow.settings.get()
			settings.update(
				phone=command.phone,
				email=command.email,
				address=command.address,
				address_note=command.address_note,
				map_embed_url=command.map_embed_url,
				socials=[SocialLink(name=s.name, href=s.href) for s in command.socials],
			)
			await self.uow.settings.update(settings)
			return SettingsMapper.to_dto(settings)
