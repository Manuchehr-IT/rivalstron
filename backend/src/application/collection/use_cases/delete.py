from src.application.collection.commands import DeleteCollectionCommand
from src.infrastructure.database import UnitOfWork


class DeleteCollection:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: DeleteCollectionCommand) -> None:
		async with self.uow:
			await self.uow.collection.delete(command.id)
