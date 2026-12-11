from src.application.brand.commands import DeleteBrandCommand
from src.infrastructure.database import UnitOfWork


class DeleteBrand:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: DeleteBrandCommand) -> None:
		async with self.uow:
			await self.uow.brand.delete(command.id)
