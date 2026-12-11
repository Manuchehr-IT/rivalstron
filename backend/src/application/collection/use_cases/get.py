from src.application.collection.dtos import CollectionDTO
from src.application.collection.mappers import CollectionMapper
from src.application.collection.queries import GetCollectionQuery
from src.infrastructure.database import UnitOfWork


class GetCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, query: GetCollectionQuery) -> CollectionDTO:
		async with self.uow:
			collection = await self.uow.collection.get(id=query.id)
			return CollectionMapper.to_dto(collection)
