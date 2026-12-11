from pydantic import BaseModel


class AuthLoginRequest(BaseModel):
	username: str
	password: str

class AuthResultResponse(BaseModel):
	access_token: str

class MeResponse(BaseModel):
	username: str
