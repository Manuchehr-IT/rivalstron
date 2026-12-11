from src.application.collection.commands import RemoveProductFromCollectionCommand
from src.domain.collection.exceptions import CollectionNotFoundError
from src.infrastructure.database import UnitOfWork


class RemoveProductFromCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: RemoveProductFromCollectionCommand) -> None:
		async with self.uow:
			if not await self.uow.collection.exists(command.collection_id):
				raise CollectionNotFoundError(id=str(command.collection_id))

			await self.uow.collection_products.remove(command.collection_id, command.product_id)
