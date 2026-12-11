from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class CreateProductRequest(BaseModel):
	brand_id: UUID
	name: str
	short_description: str | None = None
	long_description: str | None = None
	variants: dict[str, Any] = {}
	is_visible: bool = True

class UpdateProductRequest(BaseModel):
	brand_id: UUID
	name: str
	short_description: str | None
	long_description: str | None
	variants: dict[str, Any]
	priority: int
	is_visible: bool

class ReorderProductImagesRequest(BaseModel):
	image_ids: list[UUID]

class ProductImageResponse(BaseModel):
	id: UUID
	url: str
	alt: str | None
	sort_order: int

class ProductResponse(BaseModel):
	id: UUID
	brand_id: UUID
	name: str
	short_description: str | None
	long_description: str | None
	variants: dict[str, Any]
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime
	images: list[ProductImageResponse]

class ListProductsResponse(BaseModel):
	items: list[ProductResponse]
	count: int
