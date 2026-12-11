from src.application.settings.dtos import SettingsDTO, SocialLinkDTO
from src.domain.settings.entities import Settings


class SettingsMapper:
	@staticmethod
	def to_dto(settings: Settings) -> SettingsDTO:
		return SettingsDTO(
			id=settings.id,
			phone=settings.phone,
			email=settings.email,
			address=settings.address,
			address_note=settings.address_note,
			map_embed_url=settings.map_embed_url,
			socials=[SocialLinkDTO(name=s.name, href=s.href) for s in settings.socials],
			created_at=settings.created_at,
			images=dict(settings.images),
			updated_at=settings.updated_at,
		)
