from src.application.product.commands import CreateProductCommand
from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.domain.brand.exceptions import BrandNotFoundError
from src.domain.product.entities import Product
from src.infrastructure.database import UnitOfWork


class CreateProduct:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: CreateProductCommand) -> ProductDTO:
		async with self.uow:
			if not await self.uow.brand.exists(command.brand_id):
				raise BrandNotFoundError(id=str(command.brand_id))

			product = Product.create(
				brand_id=command.brand_id,
				name=command.name,
				short_description=command.short_description,
				long_description=command.long_description,
				variants=command.variants,
				is_visible=command.is_visible,
			)
			await self.uow.product.add(product)
			return ProductMapper.to_dto(product)
