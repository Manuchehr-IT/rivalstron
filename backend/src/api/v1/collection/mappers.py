from uuid import UUID

from src.application.collection.commands import (
	AddProductToCollectionCommand,
	CreateCollectionCommand,
	DeleteCollectionCommand,
	RemoveProductFromCollectionCommand,
	UpdateCollectionCommand,
)
from src.application.collection.dtos import CollectionDTO, ListCollectionsDTO
from src.application.collection.queries import GetCollectionQuery, ListCollectionsQuery
from src.core.sorting import parse_sort

from . import schemas


class CollectionMapper:
	@staticmethod
	def to_response(dto: CollectionDTO) -> schemas.CollectionResponse:
		return schemas.CollectionResponse(
			id=dto.id,
			brand_id=dto.brand_id,
			name=dto.name,
			priority=dto.priority,
			is_visible=dto.is_visible,
			created_at=dto.created_at,
			updated_at=dto.updated_at,
		)

class CreateCollectionMapper:
	@staticmethod
	def to_command(request: schemas.CreateCollectionRequest) -> CreateCollectionCommand:
		return CreateCollectionCommand(
			brand_id=request.brand_id,
			name=request.name,
			is_visible=request.is_visible,
		)

class GetCollectionMapper:
	@staticmethod
	def to_query(id: UUID) -> GetCollectionQuery:
		return GetCollectionQuery(id=id)

class ListCollectionsMapper:
	@staticmethod
	def to_query(
		limit: int,
		offset: int,
		q: str | None,
		sort: str | None,
		brand_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> ListCollectionsQuery:
		return ListCollectionsQuery(
			limit=limit,
			offset=offset,
			q=q,
			sort=parse_sort(sort),
			brand_id=brand_id,
			is_visible=is_visible,
			brand_visible_only=brand_visible_only,
		)

	@staticmethod
	def to_response(dto: ListCollectionsDTO) -> schemas.ListCollectionsResponse:
		return schemas.ListCollectionsResponse(
			items=[CollectionMapper.to_response(item) for item in dto.items],
			count=dto.count,
		)

class UpdateCollectionMapper:
	@staticmethod
	def to_command(request: schemas.UpdateCollectionRequest, id: UUID) -> UpdateCollectionCommand:
		return UpdateCollectionCommand(
			id=id,
			brand_id=request.brand_id,
			name=request.name,
			priority=request.priority,
			is_visible=request.is_visible,
		)

class DeleteCollectionMapper:
	@staticmethod
	def to_command(id: UUID) -> DeleteCollectionCommand:
		return DeleteCollectionCommand(id=id)

class AddProductToCollectionMapper:
	@staticmethod
	def to_command(collection_id: UUID, product_id: UUID) -> AddProductToCollectionCommand:
		return AddProductToCollectionCommand(collection_id=collection_id, product_id=product_id)

class RemoveProductFromCollectionMapper:
	@staticmethod
	def to_command(collection_id: UUID, product_id: UUID) -> RemoveProductFromCollectionCommand:
		return RemoveProductFromCollectionCommand(collection_id=collection_id, product_id=product_id)
