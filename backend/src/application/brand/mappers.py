from src.application.brand.dtos import BrandDTO
from src.domain.brand.entities import Brand


class BrandMapper:
	@staticmethod
	def to_dto(brand: Brand) -> BrandDTO:
		return BrandDTO(
			id=brand.id,
			name=brand.name,
			description=brand.description,
			image_url=brand.image_url,
			priority=brand.priority,
			is_visible=brand.is_visible,
			created_at=brand.created_at,
			updated_at=brand.updated_at,
		)
