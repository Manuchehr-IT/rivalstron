from src.domain.session.entities import Session
from src.infrastructure.database.models import SessionModel


class SessionMapper:
	@staticmethod
	def to_domain(model: SessionModel) -> Session:
		return Session(
			id=model.id,
			refresh_token_hash=model.refresh_token_hash,
			previous_refresh_token_hash=model.previous_refresh_token_hash,
			previous_token_valid_until=model.previous_token_valid_until,
			user_agent=model.user_agent,
			ip_address=model.ip_address,
			last_used_at=model.last_used_at,
			expires_at=model.expires_at,
			revoked_at=model.revoked_at,
			created_at=model.created_at,
		)

	@staticmethod
	def to_model(session: Session) -> SessionModel:
		return SessionModel(
			id=session.id,
			refresh_token_hash=session.refresh_token_hash,
			previous_refresh_token_hash=session.previous_refresh_token_hash,
			previous_token_valid_until=session.previous_token_valid_until,
			user_agent=session.user_agent,
			ip_address=session.ip_address,
			last_used_at=session.last_used_at,
			expires_at=session.expires_at,
			revoked_at=session.revoked_at,
			created_at=session.created_at,
		)

	@staticmethod
	def update_model(model: SessionModel, session: Session) -> None:
		model.refresh_token_hash = session.refresh_token_hash
		model.previous_refresh_token_hash = session.previous_refresh_token_hash
		model.previous_token_valid_until = session.previous_token_valid_until
		model.last_used_at = session.last_used_at
		model.expires_at = session.expires_at
		model.revoked_at = session.revoked_at
