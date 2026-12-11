from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class SocialLinkDTO(BaseModel):
	name: str
	href: str

class SettingsDTO(BaseModel):
	id: UUID
	phone: str
	email: str | None
	address: str
	address_note: str | None
	map_embed_url: str | None
	socials: list[SocialLinkDTO]
	images: dict[str, str]
	created_at: datetime
	updated_at: datetime
