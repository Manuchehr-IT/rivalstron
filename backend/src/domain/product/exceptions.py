from typing import Any

from src.core.errors import BadRequestError, ConflictError, NotFoundError


class ProductNotFoundError(NotFoundError):
	code = "product_not_found"

	def __init__(self, **context: Any):
		super().__init__("Product", **context)

class ProductAlreadyExistsError(ConflictError):
	code = "product_already_exists"

	def __init__(self, **context: Any):
		super().__init__("Product already exists", **context)

class ProductImageNotFoundError(NotFoundError):
	code = "product_image_not_found"

	def __init__(self, **context: Any):
		super().__init__("Product image", **context)

class ProductImageOrderMismatchError(BadRequestError):
	code = "product_image_order_mismatch"

	def __init__(self):
		super().__init__("Image order must contain exactly the product's current image ids")

class ProductImageLimitExceededError(BadRequestError):
	code = "product_image_limit_exceeded"

	def __init__(self, limit: int, **context: Any):
		super().__init__(f"A product can have at most {limit} images", limit=limit, **context)
