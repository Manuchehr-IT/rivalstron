from src.application.brand.commands import UpdateBrandCommand
from src.application.brand.dtos import BrandDTO
from src.application.brand.mappers import BrandMapper
from src.infrastructure.database import UnitOfWork


class UpdateBrand:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: UpdateBrandCommand) -> BrandDTO:
		async with self.uow:
			brand = await self.uow.brand.get(id=command.id)
			brand.update(
				name=command.name,
				description=command.description,
				priority=command.priority,
				is_visible=command.is_visible,
			)
			await self.uow.brand.update(brand)
			return BrandMapper.to_dto(brand)
