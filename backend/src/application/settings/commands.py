from pydantic import BaseModel

from src.domain.settings.entities import SiteImageSlot


class SocialLinkCommand(BaseModel):
	name: str
	href: str

class UpdateSettingsImageCommand(BaseModel):
	slot: SiteImageSlot
	content: bytes | None
	content_type: str | None

class UpdateSettingsCommand(BaseModel):
	phone: str
	email: str | None
	address: str
	address_note: str | None
	map_embed_url: str | None = None
	socials: list[SocialLinkCommand]
