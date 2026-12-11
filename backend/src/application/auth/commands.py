from pydantic import BaseModel


class AuthLoginCommand(BaseModel):
	username: str
	password: str
	user_agent: str | None = None
	ip_address: str | None = None

class AuthRefreshCommand(BaseModel):
	refresh_token: str

class AuthLogoutCommand(BaseModel):
	refresh_token: str
