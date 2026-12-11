from typing import Any
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from src.application.session.service import SessionService
from src.core.config import settings
from src.core.errors import AuthenticationFailedError
from src.infrastructure.database import UnitOfWork
from src.infrastructure.security.hasher import Hasher
from src.infrastructure.security.jwt import JWTService
from src.infrastructure.storage import FileStorageService

security = HTTPBearer(auto_error=False)

async def get_redis(request: Request) -> Redis:
	return request.app.state.redis

async def get_engine_client(request: Request) -> AsyncEngine:
	return request.app.state.engine

async def get_session_factory(request: Request) -> async_sessionmaker[AsyncSession]:
	return request.app.state.session_maker

async def get_uow(
	session_factory: async_sessionmaker[AsyncSession] = Depends(get_session_factory)
) -> UnitOfWork:
	return UnitOfWork(session_factory)

async def get_jwt_service() -> JWTService:
	return JWTService(
		secret_key=settings.jwt.secret_key,
		algorithm=settings.jwt.algorithm,
		access_token_expire_minutes=settings.jwt.access_token_expire_minutes,
	)

async def get_hasher() -> Hasher:
	return Hasher()

async def get_file_storage() -> FileStorageService:
	return FileStorageService()

async def get_session_service(
	uow: UnitOfWork = Depends(get_uow),
	hasher: Hasher = Depends(get_hasher),
) -> SessionService:
	return SessionService(uow, hasher)

async def get_token_payload(
	credentials: HTTPAuthorizationCredentials = Depends(security),
	jwt_service: JWTService = Depends(get_jwt_service)
) -> dict[str, Any]:
	if not credentials:
		raise AuthenticationFailedError("missing")

	return jwt_service.verify_token(credentials.credentials)

async def require_admin(
	token_payload: dict[str, Any] = Depends(get_token_payload),
	session_service: SessionService = Depends(get_session_service),
) -> str:
	"""There's no user table — the only identity is the static admin from settings.admin, so a
	valid access token is by definition the admin. The `sid` claim ties the token to a row in
	`sessions` — checked on every request, not just at refresh, so revoking a session (logout,
	logout-everywhere) locks it out immediately instead of waiting for the access token to expire
	on its own."""
	username = token_payload.get("sub")
	sid = token_payload.get("sid")
	if not username or username != settings.admin.username or not sid:
		raise AuthenticationFailedError("invalid")

	try:
		session_id = UUID(sid)
	except ValueError as e:
		raise AuthenticationFailedError("invalid") from e

	async with session_service.uow:
		session = await session_service.uow.sessions.get(session_id)
	if not session or session.is_revoked or session.is_expired:
		raise AuthenticationFailedError("invalid")

	return username

async def is_admin_request(
	credentials: HTTPAuthorizationCredentials | None = Depends(security),
	jwt_service: JWTService = Depends(get_jwt_service),
	session_service: SessionService = Depends(get_session_service),
) -> bool:
	"""Для публичных GET, у которых админ видит больше (скрытые записи): без токена — обычный
	посетитель, с токеном — полная проверка как у require_admin. Просроченный/неверный токен
	намеренно даёт 401, а не тихо "посетителя": иначе админка при истёкшем access-токене молча
	показывала бы только видимые записи вместо того, чтобы запустить refresh."""
	if credentials is None:
		return False
	payload = jwt_service.verify_token(credentials.credentials)
	await require_admin(payload, session_service)
	return True
