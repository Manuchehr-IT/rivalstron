from uuid import UUID

from pydantic import BaseModel

from src.core.sorting import SortField
from src.core.text import SearchQuery


class GetProductQuery(BaseModel):
	id: UUID

class ListProductsQuery(BaseModel):
	limit: int
	offset: int
	q: SearchQuery
	sort: list[SortField]
	brand_id: UUID | None
	collection_id: UUID | None
	is_visible: bool | None
	# публичный каталог: товар виден, только если не скрыта и его марка
	brand_visible_only: bool = False
