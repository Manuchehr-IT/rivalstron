from src.application.collection.commands import UpdateCollectionCommand
from src.application.collection.dtos import CollectionDTO
from src.application.collection.mappers import CollectionMapper
from src.domain.brand.exceptions import BrandNotFoundError
from src.infrastructure.database import UnitOfWork


class UpdateCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: UpdateCollectionCommand) -> CollectionDTO:
		async with self.uow:
			collection = await self.uow.collection.get(id=command.id)
			if command.brand_id != collection.brand_id:
				if not await self.uow.brand.exists(command.brand_id):
					raise BrandNotFoundError(id=str(command.brand_id))
				# В коллекции могут лежать только товары её марки — при переносе в другую очищаем состав.
				await self.uow.collection_products.remove_all_for_collection(collection.id)
			collection.update(
				brand_id=command.brand_id,
				name=command.name,
				priority=command.priority,
				is_visible=command.is_visible,
			)
			await self.uow.collection.update(collection)
			return CollectionMapper.to_dto(collection)
