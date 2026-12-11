from pydantic_settings import BaseSettings


class AdminSettings(BaseSettings):
	username: str
	password: str
