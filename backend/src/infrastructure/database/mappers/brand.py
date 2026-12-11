from src.domain.brand.entities import Brand
from src.infrastructure.database.models import BrandModel


class BrandMapper:
	@staticmethod
	def to_domain(model: BrandModel) -> Brand:
		return Brand(
			id=model.id,
			name=model.name,
			description=model.description,
			image_url=model.image_url,
			priority=model.priority,
			is_visible=model.is_visible,
			created_at=model.created_at,
			updated_at=model.updated_at,
		)

	@staticmethod
	def to_model(brand: Brand) -> BrandModel:
		return BrandModel(
			id=brand.id,
			name=brand.name,
			description=brand.description,
			image_url=brand.image_url,
			priority=brand.priority,
			is_visible=brand.is_visible,
			created_at=brand.created_at,
			updated_at=brand.updated_at,
		)
