from uuid import UUID

from pydantic import BaseModel


class CreateBrandCommand(BaseModel):
	name: str
	description: str | None
	is_visible: bool

class UpdateBrandCommand(BaseModel):
	id: UUID
	name: str
	description: str | None
	priority: int
	is_visible: bool

class DeleteBrandCommand(BaseModel):
	id: UUID

class UpdateBrandImageCommand(BaseModel):
	brand_id: UUID
	content: bytes | None
	content_type: str | None
