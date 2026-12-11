from src.application.product.dtos import ProductDTO
from src.application.product.mappers import ProductMapper
from src.application.product.queries import GetProductQuery
from src.infrastructure.database import UnitOfWork


class GetProduct:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: GetProductQuery) -> ProductDTO:
		async with self.uow:
			product = await self.uow.product.get(id=query.id)
			return ProductMapper.to_dto(product)
