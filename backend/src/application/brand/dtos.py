from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class BrandDTO(BaseModel):
	id: UUID
	name: str
	description: str | None
	image_url: str | None
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

class ListBrandsDTO(BaseModel):
	items: list[BrandDTO]
	count: int
