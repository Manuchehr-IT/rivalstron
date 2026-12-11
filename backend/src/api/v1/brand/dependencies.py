from fastapi import Depends

from src.api.dependencies import get_file_storage, get_uow
from src.application.brand.use_cases import (
	CreateBrand,
	DeleteBrand,
	GetBrand,
	ListBrands,
	UpdateBrand,
	UpdateBrandImage,
)
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService


def provide_create_brand(uow: UnitOfWork = Depends(get_uow)) -> CreateBrand:
	return CreateBrand(uow)

def provide_get_brand(uow: UnitOfWork = Depends(get_uow)) -> GetBrand:
	return GetBrand(uow)

def provide_list_brands(uow: UnitOfWork = Depends(get_uow)) -> ListBrands:
	return ListBrands(uow)

def provide_update_brand(uow: UnitOfWork = Depends(get_uow)) -> UpdateBrand:
	return UpdateBrand(uow)

def provide_delete_brand(uow: UnitOfWork = Depends(get_uow)) -> DeleteBrand:
	return DeleteBrand(uow)

def provide_update_brand_image(
	uow: UnitOfWork = Depends(get_uow),
	storage: FileStorageService = Depends(get_file_storage),
) -> UpdateBrandImage:
	return UpdateBrandImage(uow, storage)
