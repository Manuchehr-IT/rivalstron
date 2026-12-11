from fastapi import Depends

from src.api.dependencies import get_jwt_service, get_session_service, get_uow
from src.application.auth.use_cases import AuthLogin, AuthLogout, AuthRefresh
from src.application.session.service import SessionService
from src.infrastructure.database import UnitOfWork
from src.infrastructure.security.jwt import JWTService


async def get_auth_login(
	uow: UnitOfWork = Depends(get_uow),
	jwt_service: JWTService = Depends(get_jwt_service),
	session_service: SessionService = Depends(get_session_service),
) -> AuthLogin:
	return AuthLogin(uow, jwt_service, session_service)

async def get_auth_refresh(
	uow: UnitOfWork = Depends(get_uow),
	jwt_service: JWTService = Depends(get_jwt_service),
	session_service: SessionService = Depends(get_session_service),
) -> AuthRefresh:
	return AuthRefresh(uow, jwt_service, session_service)

async def get_auth_logout(
	uow: UnitOfWork = Depends(get_uow),
	session_service: SessionService = Depends(get_session_service),
) -> AuthLogout:
	return AuthLogout(uow, session_service)
