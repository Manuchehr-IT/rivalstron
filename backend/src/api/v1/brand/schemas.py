from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class CreateBrandRequest(BaseModel):
	name: str
	description: str | None = None
	is_visible: bool = True

class UpdateBrandRequest(BaseModel):
	name: str
	description: str | None
	priority: int
	is_visible: bool

class BrandResponse(BaseModel):
	id: UUID
	name: str
	description: str | None
	image_url: str | None
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

class ListBrandsResponse(BaseModel):
	items: list[BrandResponse]
	count: int
