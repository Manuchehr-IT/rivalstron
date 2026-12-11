from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile

from src.api.dependencies import require_admin
from src.api.v1.brand import schemas
from src.api.v1.brand.dependencies import (
	provide_create_brand,
	provide_delete_brand,
	provide_update_brand,
	provide_update_brand_image,
)
from src.api.v1.brand.mappers import (
	BrandMapper,
	CreateBrandMapper,
	DeleteBrandMapper,
	UpdateBrandImageMapper,
	UpdateBrandMapper,
)
from src.application.brand.use_cases import CreateBrand, DeleteBrand, UpdateBrand, UpdateBrandImage

router = APIRouter(prefix="/brands", tags=["Brands"], dependencies=[Depends(require_admin)])


@router.post("", response_model=schemas.BrandResponse, status_code=201)
async def create_brand_endpoint(
	request: schemas.CreateBrandRequest,
	create_brand: CreateBrand = Depends(provide_create_brand),
):
	command = CreateBrandMapper.to_command(request)
	result_dto = await create_brand.execute(command)
	return BrandMapper.to_response(result_dto)

@router.put("/{brand_id}", response_model=schemas.BrandResponse)
async def update_brand_endpoint(
	brand_id: UUID,
	request: schemas.UpdateBrandRequest,
	update_brand: UpdateBrand = Depends(provide_update_brand),
):
	command = UpdateBrandMapper.to_command(request, id=brand_id)
	result_dto = await update_brand.execute(command)
	return BrandMapper.to_response(result_dto)

@router.delete("/{brand_id}", status_code=204)
async def delete_brand_endpoint(
	brand_id: UUID,
	delete_brand: DeleteBrand = Depends(provide_delete_brand),
):
	command = DeleteBrandMapper.to_command(id=brand_id)
	await delete_brand.execute(command)

@router.put("/{brand_id}/image", response_model=schemas.BrandResponse)
async def set_brand_image_endpoint(
	brand_id: UUID,
	file: UploadFile = File(...),
	update_brand_image: UpdateBrandImage = Depends(provide_update_brand_image),
):
	content = await file.read()
	command = UpdateBrandImageMapper.to_command(brand_id=brand_id, content=content, content_type=file.content_type)
	result_dto = await update_brand_image.execute(command)
	return BrandMapper.to_response(result_dto)

@router.delete("/{brand_id}/image", status_code=204)
async def remove_brand_image_endpoint(
	brand_id: UUID,
	update_brand_image: UpdateBrandImage = Depends(provide_update_brand_image),
):
	command = UpdateBrandImageMapper.to_command(brand_id=brand_id, content=None, content_type=None)
	await update_brand_image.execute(command)
