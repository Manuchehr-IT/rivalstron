from uuid import UUID

from fastapi import APIRouter, Depends

from src.api.dependencies import require_admin
from src.api.v1.collection import schemas
from src.api.v1.collection.dependencies import (
	provide_add_product_to_collection,
	provide_create_collection,
	provide_delete_collection,
	provide_remove_product_from_collection,
	provide_update_collection,
)
from src.api.v1.collection.mappers import (
	AddProductToCollectionMapper,
	CollectionMapper,
	CreateCollectionMapper,
	DeleteCollectionMapper,
	RemoveProductFromCollectionMapper,
	UpdateCollectionMapper,
)
from src.application.collection.use_cases import (
	AddProductToCollection,
	CreateCollection,
	DeleteCollection,
	RemoveProductFromCollection,
	UpdateCollection,
)

router = APIRouter(prefix="/collections", tags=["Collections"], dependencies=[Depends(require_admin)])


@router.post("", response_model=schemas.CollectionResponse, status_code=201)
async def create_collection_endpoint(
	request: schemas.CreateCollectionRequest,
	create_collection: CreateCollection = Depends(provide_create_collection),
):
	command = CreateCollectionMapper.to_command(request)
	result_dto = await create_collection.execute(command)
	return CollectionMapper.to_response(result_dto)

@router.put("/{collection_id}", response_model=schemas.CollectionResponse)
async def update_collection_endpoint(
	collection_id: UUID,
	request: schemas.UpdateCollectionRequest,
	update_collection: UpdateCollection = Depends(provide_update_collection),
):
	command = UpdateCollectionMapper.to_command(request, id=collection_id)
	result_dto = await update_collection.execute(command)
	return CollectionMapper.to_response(result_dto)

@router.delete("/{collection_id}", status_code=204)
async def delete_collection_endpoint(
	collection_id: UUID,
	delete_collection: DeleteCollection = Depends(provide_delete_collection),
):
	command = DeleteCollectionMapper.to_command(id=collection_id)
	await delete_collection.execute(command)

@router.post("/{collection_id}/products/{product_id}", status_code=204)
async def add_product_to_collection_endpoint(
	collection_id: UUID,
	product_id: UUID,
	add_product_to_collection: AddProductToCollection = Depends(provide_add_product_to_collection),
):
	command = AddProductToCollectionMapper.to_command(collection_id=collection_id, product_id=product_id)
	await add_product_to_collection.execute(command)

@router.delete("/{collection_id}/products/{product_id}", status_code=204)
async def remove_product_from_collection_endpoint(
	collection_id: UUID,
	product_id: UUID,
	remove_product_from_collection: RemoveProductFromCollection = Depends(provide_remove_product_from_collection),
):
	command = RemoveProductFromCollectionMapper.to_command(collection_id=collection_id, product_id=product_id)
	await remove_product_from_collection.execute(command)
