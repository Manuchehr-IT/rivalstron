from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, UploadFile

from src.api.dependencies import require_admin
from src.api.v1.product import schemas
from src.api.v1.product.dependencies import (
	provide_add_product_image,
	provide_create_product,
	provide_delete_product,
	provide_remove_product_image,
	provide_reorder_product_images,
	provide_update_product,
)
from src.api.v1.product.mappers import (
	CreateProductMapper,
	DeleteProductMapper,
	ProductMapper,
	RemoveProductImageMapper,
	ReorderProductImagesMapper,
	UpdateProductMapper,
)
from src.application.product.commands import AddProductImageCommand
from src.application.product.use_cases import (
	AddProductImage,
	CreateProduct,
	DeleteProduct,
	RemoveProductImage,
	ReorderProductImages,
	UpdateProduct,
)

router = APIRouter(prefix="/products", tags=["Products"], dependencies=[Depends(require_admin)])


@router.post("", response_model=schemas.ProductResponse, status_code=201)
async def create_product_endpoint(
	request: schemas.CreateProductRequest,
	create_product: CreateProduct = Depends(provide_create_product),
):
	command = CreateProductMapper.to_command(request)
	result_dto = await create_product.execute(command)
	return ProductMapper.to_response(result_dto)

@router.put("/{product_id}", response_model=schemas.ProductResponse)
async def update_product_endpoint(
	product_id: UUID,
	request: schemas.UpdateProductRequest,
	update_product: UpdateProduct = Depends(provide_update_product),
):
	command = UpdateProductMapper.to_command(request, id=product_id)
	result_dto = await update_product.execute(command)
	return ProductMapper.to_response(result_dto)

@router.delete("/{product_id}", status_code=204)
async def delete_product_endpoint(
	product_id: UUID,
	delete_product: DeleteProduct = Depends(provide_delete_product),
):
	command = DeleteProductMapper.to_command(id=product_id)
	await delete_product.execute(command)

@router.post("/{product_id}/images", response_model=schemas.ProductResponse, status_code=201)
async def add_product_image_endpoint(
	product_id: UUID,
	file: UploadFile = File(...),
	alt: str | None = Form(None),
	add_product_image: AddProductImage = Depends(provide_add_product_image),
):
	content = await file.read()
	command = AddProductImageCommand(product_id=product_id, content=content, content_type=file.content_type, alt=alt)
	result_dto = await add_product_image.execute(command)
	return ProductMapper.to_response(result_dto)

@router.put("/{product_id}/images/order", response_model=schemas.ProductResponse)
async def reorder_product_images_endpoint(
	product_id: UUID,
	request: schemas.ReorderProductImagesRequest,
	reorder_product_images: ReorderProductImages = Depends(provide_reorder_product_images),
):
	command = ReorderProductImagesMapper.to_command(request, product_id=product_id)
	result_dto = await reorder_product_images.execute(command)
	return ProductMapper.to_response(result_dto)

@router.delete("/{product_id}/images/{image_id}", status_code=204)
async def remove_product_image_endpoint(
	product_id: UUID,
	image_id: UUID,
	remove_product_image: RemoveProductImage = Depends(provide_remove_product_image),
):
	command = RemoveProductImageMapper.to_command(product_id=product_id, image_id=image_id)
	await remove_product_image.execute(command)
