from typing import Any

from src.core.errors import ConflictError, NotFoundError


class BrandNotFoundError(NotFoundError):
	code = "brand_not_found"

	def __init__(self, **context: Any):
		super().__init__("Brand", **context)

class BrandAlreadyExistsError(ConflictError):
	code = "brand_already_exists"

	def __init__(self, **context: Any):
		super().__init__("Brand already exists", **context)
