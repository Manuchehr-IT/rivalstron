from src.application.product.commands import AddProductImageCommand
from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.domain.product.entities import MAX_IMAGES
from src.domain.product.exceptions import ProductImageLimitExceededError
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService

_ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
_MAX_SIZE = 5 * 1024 * 1024


class AddProductImage:
	def __init__(self, uow: UnitOfWork, storage: FileStorageService):
		self.uow = uow
		self.storage = storage

	async def execute(self, command: AddProductImageCommand) -> ProductDTO:
		async with self.uow:
			product = await self.uow.product.get(id=command.product_id)

			# Проверяем лимит до записи файла на диск и его перекодирования — это та же
			# проверка, что и в Product.add_image(), просто раньше, чтобы не тратить работу
			# на файл, который домен всё равно отвергнет.
			if len(product.images) >= MAX_IMAGES:
				raise ProductImageLimitExceededError(limit=MAX_IMAGES)

			self.storage.validate(
				content_type=command.content_type,
				content=command.content,
				allowed_types=_ALLOWED_TYPES,
				max_size=_MAX_SIZE,
			)
			url = self.storage.save_gallery_item(
				scope=f"products/{product.id}",
				content=command.content,
				content_type=command.content_type,
			)

			with self.storage.compensate():
				product.add_image(url=url, alt=command.alt)
				await self.uow.product.update(product)

			return ProductMapper.to_dto(product)
