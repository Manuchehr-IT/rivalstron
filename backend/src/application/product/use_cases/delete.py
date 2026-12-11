from src.application.product.commands import DeleteProductCommand
from src.infrastructure.database import UnitOfWork


class DeleteProduct:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: DeleteProductCommand) -> None:
		async with self.uow:
			await self.uow.product.delete(command.id)
