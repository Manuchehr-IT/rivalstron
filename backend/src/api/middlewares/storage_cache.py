from collections.abc import Awaitable, Callable

from fastapi import Request, Response


async def storage_cache_middleware(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
	"""Любой URL, который когда-либо выдал FileStorageService, неизменен по этому конкретному
	пути+query: имя файла из save_slot (`field.{ext}`) переиспользуется при замене, но её
	собственный `?v=<hash>` каждый раз генерируется заново (см. service.py), поэтому старая
	ссылка никогда не покажет новые байты; имя файла из save_gallery_item — случайный uuid,
	который никогда не переиспользуется. Под /storage ничего не меняется "под" уже выданным
	клиенту URL, поэтому кешировать навсегда всегда безопасно."""
	response = await call_next(request)
	if request.url.path.startswith("/storage/"):
		response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
	return response
