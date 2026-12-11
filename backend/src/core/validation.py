from typing import Any

from src.core.errors import BadRequestError

MAX_NAME_LENGTH = 64
MIN_PRIORITY = 0
MAX_PRIORITY = 999_999


class TextTooLongError(BadRequestError):
	code = "text_too_long"

	def __init__(self, *, field: str, max_length: int, actual_length: int, **context: Any):
		super().__init__(
			f"{field} must be at most {max_length} characters",
			field=field, max_length=max_length, actual_length=actual_length, **context,
		)

class NumberOutOfRangeError(BadRequestError):
	code = "number_out_of_range"

	def __init__(self, *, field: str, min_value: int, max_value: int, **context: Any):
		super().__init__(
			f"{field} must be between {min_value} and {max_value}",
			field=field, min_value=min_value, max_value=max_value, **context,
		)

def ensure_bounded_text(value: str, *, max_length: int = MAX_NAME_LENGTH, field: str = "name") -> None:
	"""Общий примитив для ограничения длины текстовых полей сущностей (название марки/
	коллекции/товара и т.п.) — один лимит на все домены, а не дублированная константа."""
	if len(value) > max_length:
		raise TextTooLongError(field=field, max_length=max_length, actual_length=len(value))

def ensure_in_range(value: int, *, min_value: int = MIN_PRIORITY, max_value: int = MAX_PRIORITY, field: str) -> None:
	"""Общий примитив для ограничения целочисленных полей сущностей (приоритет сортировки
	марки/коллекции/товара и т.п.)."""
	if not min_value <= value <= max_value:
		raise NumberOutOfRangeError(field=field, min_value=min_value, max_value=max_value)
