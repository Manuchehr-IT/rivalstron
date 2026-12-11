from src.application.brand.dtos import ListBrandsDTO
from src.application.brand.mappers import BrandMapper
from src.application.brand.queries import ListBrandsQuery
from src.infrastructure.database import UnitOfWork


class ListBrands:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: ListBrandsQuery) -> ListBrandsDTO:
		async with self.uow:
			brands = await self.uow.brand.list(
				limit=query.limit,
				offset=query.offset,
				q=query.q,
				sort=query.sort,
				is_visible=query.is_visible,
			)
			count = await self.uow.brand.count(
				q=query.q,
				is_visible=query.is_visible,
			)
			return ListBrandsDTO(
				items=[BrandMapper.to_dto(m) for m in brands],
				count=count,
			)
