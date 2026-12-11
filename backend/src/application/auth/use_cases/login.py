import hmac
from datetime import timedelta

from src.application.auth.commands import AuthLoginCommand
from src.application.auth.dtos import AuthResultDTO
from src.application.auth.exceptions import InvalidCredentialsError
from src.application.session.service import SessionService
from src.core.config import settings
from src.infrastructure.database import UnitOfWork
from src.infrastructure.security.jwt import JWTService


class AuthLogin:
	def __init__(self, uow: UnitOfWork, jwt_service: JWTService, session_service: SessionService):
		self.uow = uow
		self.jwt_service = jwt_service
		self.session_service = session_service

	async def execute(self, command: AuthLoginCommand) -> AuthResultDTO:
		valid_username = hmac.compare_digest(command.username, settings.admin.username)
		valid_password = hmac.compare_digest(command.password, settings.admin.password)
		if not (valid_username and valid_password):
			raise InvalidCredentialsError()

		async with self.uow:
			session, refresh_token = await self.session_service.create(
				user_agent=command.user_agent,
				ip_address=command.ip_address,
				ttl=timedelta(days=settings.jwt.refresh_token_expire_days),
			)

		access_token = self.jwt_service.create_access_token(payload={"sub": settings.admin.username, "sid": str(session.id)})
		return AuthResultDTO(access_token=access_token, refresh_token=refresh_token)
