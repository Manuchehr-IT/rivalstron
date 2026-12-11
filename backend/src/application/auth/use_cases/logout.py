from src.application.auth.commands import AuthLogoutCommand
from src.application.session.service import SessionService
from src.infrastructure.database import UnitOfWork


class AuthLogout:
	def __init__(self, uow: UnitOfWork, session_service: SessionService):
		self.uow = uow
		self.session_service = session_service

	async def execute(self, command: AuthLogoutCommand) -> None:
		async with self.uow:
			await self.session_service.revoke_by_token(command.refresh_token)
