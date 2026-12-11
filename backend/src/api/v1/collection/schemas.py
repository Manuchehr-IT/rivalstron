from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class CreateCollectionRequest(BaseModel):
	brand_id: UUID
	name: str
	is_visible: bool = True

class UpdateCollectionRequest(BaseModel):
	brand_id: UUID
	name: str
	priority: int
	is_visible: bool

class CollectionResponse(BaseModel):
	id: UUID
	brand_id: UUID
	name: str
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

class ListCollectionsResponse(BaseModel):
	items: list[CollectionResponse]
	count: int
