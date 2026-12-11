from uuid import UUID

from pydantic import BaseModel

from src.core.sorting import SortField
from src.core.text import SearchQuery


class GetBrandQuery(BaseModel):
	id: UUID

class ListBrandsQuery(BaseModel):
	limit: int
	offset: int
	q: SearchQuery
	sort: list[SortField]
	is_visible: bool | None
