from uuid import UUID

from src.application.brand.commands import (
	CreateBrandCommand,
	DeleteBrandCommand,
	UpdateBrandCommand,
	UpdateBrandImageCommand,
)
from src.application.brand.dtos import BrandDTO, ListBrandsDTO
from src.application.brand.queries import GetBrandQuery, ListBrandsQuery
from src.core.sorting import parse_sort

from . import schemas


class BrandMapper:
	@staticmethod
	def to_response(dto: BrandDTO) -> schemas.BrandResponse:
		return schemas.BrandResponse(
			id=dto.id,
			name=dto.name,
			description=dto.description,
			image_url=dto.image_url,
			priority=dto.priority,
			is_visible=dto.is_visible,
			created_at=dto.created_at,
			updated_at=dto.updated_at,
		)

class CreateBrandMapper:
	@staticmethod
	def to_command(request: schemas.CreateBrandRequest) -> CreateBrandCommand:
		return CreateBrandCommand(
			name=request.name,
			description=request.description,
			is_visible=request.is_visible,
		)

class GetBrandMapper:
	@staticmethod
	def to_query(id: UUID) -> GetBrandQuery:
		return GetBrandQuery(id=id)

class ListBrandsMapper:
	@staticmethod
	def to_query(limit: int, offset: int, q: str | None, sort: str | None, is_visible: bool | None) -> ListBrandsQuery:
		return ListBrandsQuery(
			limit=limit,
			offset=offset,
			q=q,
			sort=parse_sort(sort),
			is_visible=is_visible,
		)

	@staticmethod
	def to_response(dto: ListBrandsDTO) -> schemas.ListBrandsResponse:
		return schemas.ListBrandsResponse(
			items=[BrandMapper.to_response(item) for item in dto.items],
			count=dto.count,
		)

class UpdateBrandMapper:
	@staticmethod
	def to_command(request: schemas.UpdateBrandRequest, id: UUID) -> UpdateBrandCommand:
		return UpdateBrandCommand(
			id=id,
			name=request.name,
			description=request.description,
			priority=request.priority,
			is_visible=request.is_visible,
		)

class DeleteBrandMapper:
	@staticmethod
	def to_command(id: UUID) -> DeleteBrandCommand:
		return DeleteBrandCommand(id=id)

class UpdateBrandImageMapper:
	@staticmethod
	def to_command(brand_id: UUID, content: bytes | None, content_type: str | None) -> UpdateBrandImageCommand:
		return UpdateBrandImageCommand(brand_id=brand_id, content=content, content_type=content_type)
