from src.application.brand.commands import UpdateBrandImageCommand
from src.application.brand.dtos import BrandDTO
from src.application.brand.mappers import BrandMapper
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService

_ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
_MAX_SIZE = 8 * 1024 * 1024


class UpdateBrandImage:
	def __init__(self, uow: UnitOfWork, storage: FileStorageService):
		self.uow = uow
		self.storage = storage

	async def execute(self, command: UpdateBrandImageCommand) -> BrandDTO:
		async with self.uow:
			brand = await self.uow.brand.get(id=command.brand_id)
			scope = f"brands/{brand.id}"

			if command.content is None:
				self.storage.delete_slot(scope=scope, field="image")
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
					field="image",
					content=command.content,
					content_type=command.content_type,
				)

			with self.storage.compensate():
				brand.set_image(url)
				await self.uow.brand.update(brand)

			return BrandMapper.to_dto(brand)
