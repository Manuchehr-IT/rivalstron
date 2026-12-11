from fastapi import Depends

from src.api.dependencies import get_file_storage, get_uow
from src.application.product.use_cases import (
	AddProductImage,
	CreateProduct,
	DeleteProduct,
	GetProduct,
	ListProducts,
	RemoveProductImage,
	ReorderProductImages,
	UpdateProduct,
)
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService


def provide_create_product(uow: UnitOfWork = Depends(get_uow)) -> CreateProduct:
	return CreateProduct(uow)

def provide_get_product(uow: UnitOfWork = Depends(get_uow)) -> GetProduct:
	return GetProduct(uow)

def provide_list_products(uow: UnitOfWork = Depends(get_uow)) -> ListProducts:
	return ListProducts(uow)

def provide_update_product(uow: UnitOfWork = Depends(get_uow)) -> UpdateProduct:
	return UpdateProduct(uow)

def provide_delete_product(uow: UnitOfWork = Depends(get_uow)) -> DeleteProduct:
	return DeleteProduct(uow)

def provide_add_product_image(
	uow: UnitOfWork = Depends(get_uow),
	storage: FileStorageService = Depends(get_file_storage),
) -> AddProductImage:
	return AddProductImage(uow, storage)

def provide_remove_product_image(
	uow: UnitOfWork = Depends(get_uow),
	storage: FileStorageService = Depends(get_file_storage),
) -> RemoveProductImage:
	return RemoveProductImage(uow, storage)

def provide_reorder_product_images(uow: UnitOfWork = Depends(get_uow)) -> ReorderProductImages:
	return ReorderProductImages(uow)
