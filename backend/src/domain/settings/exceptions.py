from typing import Any

from src.core.errors import BadRequestError, NotFoundError


class SettingsNotFoundError(NotFoundError):
	code = "settings_not_found"

	def __init__(self, **context: Any):
		super().__init__("Settings", **context)


class InvalidMapEmbedUrlError(BadRequestError):
	code = "invalid_map_embed_url"

	def __init__(self, **context: Any):
		super().__init__(
			"Map must be a Google Maps embed link (https://www.google.com/maps/embed...)", **context
		)
