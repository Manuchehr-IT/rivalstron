from src.application.collection.dtos import CollectionDTO
from src.domain.collection.entities import Collection


class CollectionMapper:
	@staticmethod
	def to_dto(collection: Collection) -> CollectionDTO:
		return CollectionDTO(
			id=collection.id,
			brand_id=collection.brand_id,
			name=collection.name,
			priority=collection.priority,
			is_visible=collection.is_visible,
			created_at=collection.created_at,
			updated_at=collection.updated_at,
		)
