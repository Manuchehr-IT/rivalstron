from src.application.collection.dtos import ListCollectionsDTO
from src.application.collection.mappers import CollectionMapper
from src.application.collection.queries import ListCollectionsQuery
from src.infrastructure.database import UnitOfWork


class ListCollections:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: ListCollectionsQuery) -> ListCollectionsDTO:
		async with self.uow:
			collections = await self.uow.collection.list(
				limit=query.limit,
				offset=query.offset,
				q=query.q,
				sort=query.sort,
				brand_id=query.brand_id,
				is_visible=query.is_visible,
				brand_visible_only=query.brand_visible_only,
			)
			count = await self.uow.collection.count(
				q=query.q,
				brand_id=query.brand_id,
				is_visible=query.is_visible,
				brand_visible_only=query.brand_visible_only,
			)
			return ListCollectionsDTO(
				items=[CollectionMapper.to_dto(m) for m in collections],
				count=count,
			)
