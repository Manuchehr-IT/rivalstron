from src.domain.collection.entities import Collection
from src.infrastructure.database.models import CollectionModel


class CollectionMapper:
	@staticmethod
	def to_domain(model: CollectionModel) -> Collection:
		return Collection(
			id=model.id,
			brand_id=model.brand_id,
			name=model.name,
			priority=model.priority,
			is_visible=model.is_visible,
			created_at=model.created_at,
			updated_at=model.updated_at,
		)

	@staticmethod
	def to_model(collection: Collection) -> CollectionModel:
		return CollectionModel(
			id=collection.id,
			brand_id=collection.brand_id,
			name=collection.name,
			priority=collection.priority,
			is_visible=collection.is_visible,
			created_at=collection.created_at,
			updated_at=collection.updated_at,
		)
