from uuid import UUID

from pydantic import BaseModel


class CreateCollectionCommand(BaseModel):
	brand_id: UUID
	name: str
	is_visible: bool

class UpdateCollectionCommand(BaseModel):
	id: UUID
	brand_id: UUID
	name: str
	priority: int
	is_visible: bool

class DeleteCollectionCommand(BaseModel):
	id: UUID

class AddProductToCollectionCommand(BaseModel):
	collection_id: UUID
	product_id: UUID

class RemoveProductFromCollectionCommand(BaseModel):
	collection_id: UUID
	product_id: UUID
