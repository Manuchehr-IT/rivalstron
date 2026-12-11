from src.application.product.dtos import ListProductsDTO
from src.application.product.mappers import ProductMapper
from src.application.product.queries import ListProductsQuery
from src.infrastructure.database import UnitOfWork


class ListProducts:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: ListProductsQuery) -> ListProductsDTO:
		async with self.uow:
			products = await self.uow.product.list(
				limit=query.limit,
				offset=query.offset,
				q=query.q,
				sort=query.sort,
				brand_id=query.brand_id,
				collection_id=query.collection_id,
				is_visible=query.is_visible,
				brand_visible_only=query.brand_visible_only,
			)
			count = await self.uow.product.count(
				q=query.q,
				brand_id=query.brand_id,
				collection_id=query.collection_id,
				is_visible=query.is_visible,
				brand_visible_only=query.brand_visible_only,
			)
			return ListProductsDTO(
				items=[ProductMapper.to_dto(m) for m in products],
				count=count,
			)
