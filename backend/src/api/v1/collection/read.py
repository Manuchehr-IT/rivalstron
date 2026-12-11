from uuid import UUID

from fastapi import APIRouter, Depends, Query

from src.api.dependencies import is_admin_request
from src.api.v1.brand.dependencies import provide_get_brand
from src.api.v1.brand.mappers import GetBrandMapper
from src.api.v1.collection import schemas
from src.api.v1.collection.dependencies import provide_get_collection, provide_list_collections
from src.api.v1.collection.mappers import CollectionMapper, GetCollectionMapper, ListCollectionsMapper
from src.application.brand.use_cases import GetBrand
from src.application.collection.use_cases import GetCollection, ListCollections
from src.domain.collection.exceptions import CollectionNotFoundError

router = APIRouter(prefix="/collections", tags=["Collections"])


@router.get("", response_model=schemas.ListCollectionsResponse)
async def list_collections_endpoint(
	list_collections: ListCollections = Depends(provide_list_collections),
	limit: int = Query(default=100, ge=1, le=1000),
	offset: int = Query(default=0, ge=0),
	q: str | None = Query(default=None),
	sort: str | None = Query(default=None),
	brand_id: UUID | None = Query(default=None),
	is_visible: bool | None = Query(default=None),
	is_admin: bool = Depends(is_admin_request),
):
	query = ListCollectionsMapper.to_query(
		limit=limit,
		offset=offset,
		q=q,
		sort=sort,
		brand_id=brand_id,
		is_visible=is_visible if is_admin else True,
		brand_visible_only=not is_admin,
	)
	result_dto = await list_collections.execute(query)
	return ListCollectionsMapper.to_response(result_dto)

@router.get("/{collection_id}", response_model=schemas.CollectionResponse)
async def get_collection_endpoint(
	collection_id: UUID,
	get_collection: GetCollection = Depends(provide_get_collection),
	get_brand: GetBrand = Depends(provide_get_brand),
	is_admin: bool = Depends(is_admin_request),
):
	query = GetCollectionMapper.to_query(id=collection_id)
	result_dto = await get_collection.execute(query)
	if not is_admin:
		brand_dto = await get_brand.execute(GetBrandMapper.to_query(id=result_dto.brand_id))
		if not result_dto.is_visible or not brand_dto.is_visible:
			raise CollectionNotFoundError(id=str(collection_id))
	return CollectionMapper.to_response(result_dto)
