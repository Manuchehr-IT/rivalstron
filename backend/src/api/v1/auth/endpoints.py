from fastapi import APIRouter, Depends, Request, Response

from src.application.auth.use_cases import AuthLogin, AuthLogout, AuthRefresh
from src.core.config import settings
from src.core.errors import AuthenticationFailedError

from . import schemas
from .cookies import REFRESH_COOKIE_NAME, clear_refresh_cookie, set_refresh_cookie
from .dependencies import get_auth_login, get_auth_logout, get_auth_refresh
from .mappers import AuthLoginMapper, AuthLogoutMapper, AuthRefreshMapper, AuthResultMapper

router = APIRouter(prefix="/auth", tags=["Auth"])

def _client_ip(request: Request) -> str | None:
	"""Informational only (stored on the session for a future "active sessions" list) — not a
	trust boundary, so no need for Traefik-hop-aware parsing (see docker-compose.yml's placeholder
	labels): the first hop is good enough for a human reading a device list."""
	if forwarded := request.headers.get("x-forwarded-for"):
		return forwarded.split(",")[0].strip()
	return request.client.host if request.client else None

@router.post("/login", response_model=schemas.AuthResultResponse)
async def auth_login_endpoint(
	request: schemas.AuthLoginRequest,
	http_request: Request,
	response: Response,
	auth_login: AuthLogin = Depends(get_auth_login)
):
	command = AuthLoginMapper.to_command(
		request,
		user_agent=http_request.headers.get("user-agent"),
		ip_address=_client_ip(http_request),
	)
	result_dto = await auth_login.execute(command)
	if result_dto.refresh_token:
		set_refresh_cookie(response, result_dto.refresh_token, max_age_days=settings.jwt.refresh_token_expire_days)
	return AuthResultMapper.to_response(result_dto)

@router.post("/refresh", response_model=schemas.AuthResultResponse)
async def auth_refresh_endpoint(
	http_request: Request,
	response: Response,
	auth_refresh: AuthRefresh = Depends(get_auth_refresh)
):
	raw_refresh_token = http_request.cookies.get(REFRESH_COOKIE_NAME)
	if not raw_refresh_token:
		raise AuthenticationFailedError("missing")

	command = AuthRefreshMapper.to_command(raw_refresh_token)
	result_dto = await auth_refresh.execute(command)
	if result_dto.refresh_token:
		set_refresh_cookie(response, result_dto.refresh_token, max_age_days=settings.jwt.refresh_token_expire_days)
	return AuthResultMapper.to_response(result_dto)

@router.post("/logout", status_code=204)
async def auth_logout_endpoint(
	http_request: Request,
	response: Response,
	auth_logout: AuthLogout = Depends(get_auth_logout)
):
	raw_refresh_token = http_request.cookies.get(REFRESH_COOKIE_NAME)
	if raw_refresh_token:
		await auth_logout.execute(AuthLogoutMapper.to_command(raw_refresh_token))
	clear_refresh_cookie(response)
