from src.application.auth.commands import AuthLoginCommand, AuthLogoutCommand, AuthRefreshCommand
from src.application.auth.dtos import AuthResultDTO

from . import schemas


class AuthResultMapper:
	@staticmethod
	def to_response(dto: AuthResultDTO) -> schemas.AuthResultResponse:
		return schemas.AuthResultResponse(access_token=dto.access_token)

class AuthLoginMapper:
	@staticmethod
	def to_command(request: schemas.AuthLoginRequest, user_agent: str | None, ip_address: str | None) -> AuthLoginCommand:
		return AuthLoginCommand(
			username=request.username,
			password=request.password,
			user_agent=user_agent,
			ip_address=ip_address,
		)

class AuthRefreshMapper:
	@staticmethod
	def to_command(refresh_token: str) -> AuthRefreshCommand:
		return AuthRefreshCommand(refresh_token=refresh_token)

class AuthLogoutMapper:
	@staticmethod
	def to_command(refresh_token: str) -> AuthLogoutCommand:
		return AuthLogoutCommand(refresh_token=refresh_token)
