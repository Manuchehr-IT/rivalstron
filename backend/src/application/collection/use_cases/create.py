from src.application.collection.commands import CreateCollectionCommand
from src.application.collection.dtos import CollectionDTO
from src.application.collection.mappers import CollectionMapper
from src.domain.brand.exceptions import BrandNotFoundError
from src.domain.collection.entities import Collection
from src.infrastructure.database import UnitOfWork


class CreateCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: CreateCollectionCommand) -> CollectionDTO:
		async with self.uow:
			if not await self.uow.brand.exists(command.brand_id):
				raise BrandNotFoundError(id=str(command.brand_id))

			collection = Collection.create(
				brand_id=command.brand_id,
				name=command.name,
				is_visible=command.is_visible,
			)
			await self.uow.collection.add(collection)
			return CollectionMapper.to_dto(collection)
