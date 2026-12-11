from src.application.brand.dtos import BrandDTO
from src.application.brand.mappers import BrandMapper
from src.application.brand.queries import GetBrandQuery
from src.infrastructure.database import UnitOfWork


class GetBrand:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: GetBrandQuery) -> BrandDTO:
		async with self.uow:
			brand = await self.uow.brand.get(id=query.id)
			return BrandMapper.to_dto(brand)
