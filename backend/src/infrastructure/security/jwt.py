from datetime import UTC, datetime, timedelta
from typing import Any

import jwt

from src.core.errors import AuthenticationFailedError


class JWTService:
	"""Сервис JWT токенов. Выпускает только access-токены — refresh-токены больше не JWT, а
	случайные opaque-строки, хранимые как хеш в таблице sessions (см. SessionService), поэтому
	их можно отозвать; тут для этого нет ни состояния, ни методов."""
	def __init__(self, secret_key: str, algorithm: str, access_token_expire_minutes: int):
		self.secret_key = secret_key
		self.algorithm = algorithm
		self.access_token_expire_minutes = access_token_expire_minutes

	def create_access_token(self, payload: dict[str, Any], expires_delta: timedelta | None = None) -> str:
		"""Создать access token"""
		to_encode = payload.copy()
		expire = datetime.now(UTC) + (expires_delta or timedelta(minutes=self.access_token_expire_minutes))

		to_encode.update({"exp": expire, "type": "access"})
		encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
		return encoded_jwt

	def verify_token(self, token: str) -> dict[str, Any]:
		"""Верифицировать access token"""
		if not token:
			raise AuthenticationFailedError("missing")

		try:
			payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm], options={"verify_exp": True})
		except jwt.ExpiredSignatureError as e:
			raise AuthenticationFailedError("expired") from e
		except jwt.InvalidTokenError as e:
			raise AuthenticationFailedError("invalid") from e

		if payload.get("type") != "access":
			raise AuthenticationFailedError("invalid")

		return payload
