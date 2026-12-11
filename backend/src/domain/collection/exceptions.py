from typing import Any

from src.core.errors import ConflictError, NotFoundError


class CollectionNotFoundError(NotFoundError):
	code = "collection_not_found"

	def __init__(self, **context: Any):
		super().__init__("Collection", **context)

class CollectionAlreadyExistsError(ConflictError):
	code = "collection_already_exists"

	def __init__(self, **context: Any):
		super().__init__("Collection already exists", **context)
