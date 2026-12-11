from fastapi import Depends

from src.api.dependencies import get_uow
from src.application.collection.use_cases import (
	AddProductToCollection,
	CreateCollection,
	DeleteCollection,
	GetCollection,
	ListCollections,
	RemoveProductFromCollection,
	UpdateCollection,
)
from src.infrastructure.database import UnitOfWork


def provide_create_collection(uow: UnitOfWork = Depends(get_uow)) -> CreateCollection:
	return CreateCollection(uow)

def provide_get_collection(uow: UnitOfWork = Depends(get_uow)) -> GetCollection:
	return GetCollection(uow)

def provide_list_collections(uow: UnitOfWork = Depends(get_uow)) -> ListCollections:
	return ListCollections(uow)

def provide_update_collection(uow: UnitOfWork = Depends(get_uow)) -> UpdateCollection:
	return UpdateCollection(uow)

def provide_delete_collection(uow: UnitOfWork = Depends(get_uow)) -> DeleteCollection:
	return DeleteCollection(uow)

def provide_add_product_to_collection(uow: UnitOfWork = Depends(get_uow)) -> AddProductToCollection:
	return AddProductToCollection(uow)

def provide_remove_product_from_collection(uow: UnitOfWork = Depends(get_uow)) -> RemoveProductFromCollection:
	return RemoveProductFromCollection(uow)
