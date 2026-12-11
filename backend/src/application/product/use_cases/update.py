from src.application.product.commands import UpdateProductCommand
from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.domain.brand.exceptions import BrandNotFoundError
from src.infrastructure.database import UnitOfWork


class UpdateProduct:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: UpdateProductCommand) -> ProductDTO:
		async with self.uow:
			product = await self.uow.product.get(id=command.id)
			if command.brand_id != product.brand_id:
				if not await self.uow.brand.exists(command.brand_id):
					raise BrandNotFoundError(id=str(command.brand_id))
				# Коллекции принадлежат марке: после переноса товар не должен остаться в коллекциях старой.
				await self.uow.collection_products.remove_all_for_product(product.id)
			product.update(
				brand_id=command.brand_id,
				name=command.name,
				short_description=command.short_description,
				long_description=command.long_description,
				variants=command.variants,
				priority=command.priority,
				is_visible=command.is_visible,
			)
			await self.uow.product.update(product)
			return ProductMapper.to_dto(product)
