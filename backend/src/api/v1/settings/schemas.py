from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class SocialLinkSchema(BaseModel):
	name: str
	href: str

class UpdateSettingsRequest(BaseModel):
	phone: str
	email: str | None
	address: str
	address_note: str | None
	map_embed_url: str | None = None
	socials: list[SocialLinkSchema]

class SettingsResponse(BaseModel):
	id: UUID
	phone: str
	email: str | None
	address: str
	address_note: str | None
	map_embed_url: str | None
	socials: list[SocialLinkSchema]
	images: dict[str, str]
	created_at: datetime
	updated_at: datetime
