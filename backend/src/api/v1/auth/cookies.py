from fastapi import Response

from src.core.config import settings

REFRESH_COOKIE_NAME = "refresh_token"
# Покрывает все auth-эндпоинты (/v1/auth/login, /refresh, /logout) — единственный принципал
# (статический admin из .env), в отличие от poker_software тут нет разделения admin/member со
# своими префиксами, так что один путь на всё.
REFRESH_COOKIE_PATH = "/v1/auth"


def set_refresh_cookie(response: Response, token: str, max_age_days: int) -> None:
	response.set_cookie(
		key=REFRESH_COOKIE_NAME,
		value=token,
		max_age=max_age_days * 24 * 60 * 60,
		httponly=True,
		secure=not settings.app.debug,
		samesite="lax",
		path=REFRESH_COOKIE_PATH,
	)

def clear_refresh_cookie(response: Response) -> None:
	response.delete_cookie(
		key=REFRESH_COOKIE_NAME,
		httponly=True,
		secure=not settings.app.debug,
		samesite="lax",
		path=REFRESH_COOKIE_PATH,
	)
