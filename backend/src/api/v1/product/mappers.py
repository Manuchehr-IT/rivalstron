from uuid import UUID

from src.application.product.commands import (
	CreateProductCommand,
	DeleteProductCommand,
	RemoveProductImageCommand,
	ReorderProductImagesCommand,
	UpdateProductCommand,
)
from src.application.product.dtos import ListProductsDTO, ProductDTO, ProductImageDTO
from src.application.product.queries import GetProductQuery, ListProductsQuery
from src.core.sorting import parse_sort

from . import schemas


class ProductImageMapper:
	@staticmethod
	def to_response(dto: ProductImageDTO) -> schemas.ProductImageResponse:
		return schemas.ProductImageResponse(
			id=dto.id,
			url=dto.url,
			alt=dto.alt,
			sort_order=dto.sort_order,
		)

class ProductMapper:
	@staticmethod
	def to_response(dto: ProductDTO) -> schemas.ProductResponse:
		return schemas.ProductResponse(
			id=dto.id,
			brand_id=dto.brand_id,
			name=dto.name,
			short_description=dto.short_description,
			long_description=dto.long_description,
			variants=dto.variants,
			priority=dto.priority,
			is_visible=dto.is_visible,
			created_at=dto.created_at,
			updated_at=dto.updated_at,
			images=[ProductImageMapper.to_response(image) for image in dto.images],
		)

class CreateProductMapper:
	@staticmethod
	def to_command(request: schemas.CreateProductRequest) -> CreateProductCommand:
		return CreateProductCommand(
			brand_id=request.brand_id,
			name=request.name,
			short_description=request.short_description,
			long_description=request.long_description,
			variants=request.variants,
			is_visible=request.is_visible,
		)

class GetProductMapper:
	@staticmethod
	def to_query(id: UUID) -> GetProductQuery:
		return GetProductQuery(id=id)

class ListProductsMapper:
	@staticmethod
	def to_query(
		limit: int,
		offset: int,
		q: str | None,
		sort: str | None,
		brand_id: UUID | None,
		collection_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> ListProductsQuery:
		return ListProductsQuery(
			limit=limit,
			offset=offset,
			q=q,
			sort=parse_sort(sort),
			brand_id=brand_id,
			collection_id=collection_id,
			is_visible=is_visible,
			brand_visible_only=brand_visible_only,
		)

	@staticmethod
	def to_response(dto: ListProductsDTO) -> schemas.ListProductsResponse:
		return schemas.ListProductsResponse(
			items=[ProductMapper.to_response(item) for item in dto.items],
			count=dto.count,
		)

class UpdateProductMapper:
	@staticmethod
	def to_command(request: schemas.UpdateProductRequest, id: UUID) -> UpdateProductCommand:
		return UpdateProductCommand(
			id=id,
			brand_id=request.brand_id,
			name=request.name,
			short_description=request.short_description,
			long_description=request.long_description,
			variants=request.variants,
			priority=request.priority,
			is_visible=request.is_visible,
		)

class DeleteProductMapper:
	@staticmethod
	def to_command(id: UUID) -> DeleteProductCommand:
		return DeleteProductCommand(id=id)

class RemoveProductImageMapper:
	@staticmethod
	def to_command(product_id: UUID, image_id: UUID) -> RemoveProductImageCommand:
		return RemoveProductImageCommand(product_id=product_id, image_id=image_id)

class ReorderProductImagesMapper:
	@staticmethod
	def to_command(request: schemas.ReorderProductImagesRequest, product_id: UUID) -> ReorderProductImagesCommand:
		return ReorderProductImagesCommand(product_id=product_id, image_ids=request.image_ids)
