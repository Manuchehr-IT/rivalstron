from src.domain.settings.entities import Settings, SocialLink
from src.infrastructure.database.models import SettingsModel


class SettingsMapper:
	@staticmethod
	def to_domain(model: SettingsModel) -> Settings:
		return Settings(
			id=model.id,
			phone=model.phone,
			email=model.email,
			address=model.address,
			address_note=model.address_note,
			map_embed_url=model.map_embed_url,
			socials=[SocialLink(name=s["name"], href=s["href"]) for s in model.socials],
			created_at=model.created_at,
			updated_at=model.updated_at,
			images=dict(model.images),
		)
