from src.application.settings.commands import SocialLinkCommand, UpdateSettingsCommand
from src.application.settings.dtos import SettingsDTO

from . import schemas


class SettingsMapper:
	@staticmethod
	def to_response(dto: SettingsDTO) -> schemas.SettingsResponse:
		return schemas.SettingsResponse(
			id=dto.id,
			phone=dto.phone,
			email=dto.email,
			address=dto.address,
			address_note=dto.address_note,
			map_embed_url=dto.map_embed_url,
			socials=[schemas.SocialLinkSchema(name=s.name, href=s.href) for s in dto.socials],
			created_at=dto.created_at,
			images=dto.images,
			updated_at=dto.updated_at,
		)

class UpdateSettingsMapper:
	@staticmethod
	def to_command(request: schemas.UpdateSettingsRequest) -> UpdateSettingsCommand:
		return UpdateSettingsCommand(
			phone=request.phone,
			email=request.email,
			address=request.address,
			address_note=request.address_note,
			map_embed_url=request.map_embed_url,
			socials=[SocialLinkCommand(name=s.name, href=s.href) for s in request.socials],
		)
