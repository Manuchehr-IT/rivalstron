from uuid import UUID

from pydantic import BaseModel

from src.core.sorting import SortField
from src.core.text import SearchQuery


class GetCollectionQuery(BaseModel):
	id: UUID

class ListCollectionsQuery(BaseModel):
	limit: int
	offset: int
	q: SearchQuery
	sort: list[SortField]
	brand_id: UUID | None
	is_visible: bool | None
	# публичный каталог: коллекция видна, только если не скрыта и её марка
	brand_visible_only: bool = False
