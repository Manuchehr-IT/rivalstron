from src.application.collection.commands import AddProductToCollectionCommand
from src.domain.collection.exceptions import CollectionNotFoundError
from src.domain.product.exceptions import ProductNotFoundError
from src.infrastructure.database import UnitOfWork


class AddProductToCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: AddProductToCollectionCommand) -> None:
		async with self.uow:
			if not await self.uow.collection.exists(command.collection_id):
				raise CollectionNotFoundError(id=str(command.collection_id))
			if not await self.uow.product.exists(command.product_id):
				raise ProductNotFoundError(id=str(command.product_id))

			await self.uow.collection_products.add(command.collection_id, command.product_id)
