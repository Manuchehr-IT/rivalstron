from src.application.settings.commands import UpdateSettingsImageCommand
from src.application.settings.dtos import SettingsDTO
from src.application.settings.mappers import SettingsMapper
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService

_ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
_MAX_SIZE = 8 * 1024 * 1024


class UpdateSettingsImage:
	def __init__(self, uow: UnitOfWork, storage: FileStorageService):
		self.uow = uow
		self.storage = storage

	async def execute(self, command: UpdateSettingsImageCommand) -> SettingsDTO:
		async with self.uow:
			settings = await self.uow.settings.get()
			scope = "site"
			field = command.slot.value

			if command.content is None:
				self.storage.delete_slot(scope=scope, field=field)
				url = None
			else:
				self.storage.validate(
					content_type=command.content_type,
					content=command.content,
					allowed_types=_ALLOWED_TYPES,
					max_size=_MAX_SIZE,
				)
				url = self.storage.save_slot(
					scope=scope,
					field=field,
					content=command.content,
					content_type=command.content_type,
				)

			with self.storage.compensate():
				settings.set_image(command.slot, url)
				await self.uow.settings.update(settings)

			return SettingsMapper.to_dto(settings)
