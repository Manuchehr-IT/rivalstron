from src.application.product.commands import RemoveProductImageCommand
from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService


class RemoveProductImage:
	def __init__(self, uow: UnitOfWork, storage: FileStorageService):
		self.uow = uow
		self.storage = storage

	async def execute(self, command: RemoveProductImageCommand) -> ProductDTO:
		async with self.uow:
			product = await self.uow.product.get(id=command.product_id)
			# Снимаем url до мутации — remove_image() сам кидает ProductImageNotFoundError,
			# если id не найден, так что до него image точно не None.
			image = next((i for i in product.images if i.id == command.image_id), None)
			product.remove_image(command.image_id)
			await self.uow.product.update(product)
			dto = ProductMapper.to_dto(product)

		# Только после успешного коммита — удаление файла до комита и последующий откат
		# транзакции оставили бы ссылку на картинку без файла за ней.
		assert image is not None
		self.storage.delete_gallery_item(image.url)
		return dto
