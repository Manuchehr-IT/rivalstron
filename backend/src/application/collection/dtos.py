from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class CollectionDTO(BaseModel):
	id: UUID
	brand_id: UUID
	name: str
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

class ListCollectionsDTO(BaseModel):
	items: list[CollectionDTO]
	count: int
