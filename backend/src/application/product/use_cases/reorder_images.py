from src.application.product.commands import ReorderProductImagesCommand
from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.infrastructure.database import UnitOfWork


class ReorderProductImages:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: ReorderProductImagesCommand) -> ProductDTO:
		async with self.uow:
			product = await self.uow.product.get(id=command.product_id)
			product.reorder_images(command.image_ids)
			await self.uow.product.update(product)
			return ProductMapper.to_dto(product)
