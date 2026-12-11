from typing import Any
from uuid import UUID

from pydantic import BaseModel


class CreateProductCommand(BaseModel):
	brand_id: UUID
	name: str
	short_description: str | None
	long_description: str | None
	variants: dict[str, Any]
	is_visible: bool

class UpdateProductCommand(BaseModel):
	id: UUID
	brand_id: UUID
	name: str
	short_description: str | None
	long_description: str | None
	variants: dict[str, Any]
	priority: int
	is_visible: bool

class DeleteProductCommand(BaseModel):
	id: UUID

class AddProductImageCommand(BaseModel):
	product_id: UUID
	content: bytes
	content_type: str | None
	alt: str | None

class RemoveProductImageCommand(BaseModel):
	product_id: UUID
	image_id: UUID

class ReorderProductImagesCommand(BaseModel):
	product_id: UUID
	image_ids: list[UUID]
