from typing import Any

from src.core.errors import BadRequestError, NotFoundError


class InvalidSessionError(BadRequestError):
	code = "invalid_session"

	def __init__(self):
		super().__init__("Invalid or expired session")

class SessionNotFoundError(NotFoundError):
	code = "session_not_found"

	def __init__(self, **context: Any):
		super().__init__("Session", **context)
