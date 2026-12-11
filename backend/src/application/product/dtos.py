from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class ProductImageDTO(BaseModel):
	id: UUID
	url: str
	alt: str | None
	sort_order: int

class ProductDTO(BaseModel):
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
	images: list[ProductImageDTO]

class ListProductsDTO(BaseModel):
	items: list[ProductDTO]
	count: int
