from src.application.brand.commands import CreateBrandCommand
from src.application.brand.dtos import BrandDTO
from src.application.brand.mappers import BrandMapper
from src.domain.brand.entities import Brand
from src.infrastructure.database import UnitOfWork


class CreateBrand:
	def __init__(self, uow: UnitOfWork):
		self.uow = uow

	async def execute(self, command: CreateBrandCommand) -> BrandDTO:
		async with self.uow:
			brand = Brand.create(
				name=command.name,
				description=command.description,
				is_visible=command.is_visible,
			)
			await self.uow.brand.add(brand)
			return BrandMapper.to_dto(brand)
