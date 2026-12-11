import uuid
from collections.abc import Callable, Generator
from contextlib import contextmanager
from pathlib import Path

from src.core.config import settings
from src.core.errors import BadRequestError

from .image import process_image

_CONTENT_TYPE_EXT = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/gif": "gif",
}


class FileStorageService:
	"""Хранение загружаемых файлов на локальном диске под /storage.

	Два режима использования:
	- "слот" (save_slot/delete_slot) — одно поле сущности (изображение марки): новая
	  загрузка заменяет старую, независимо от расширения.
	- "галерея" (save_gallery_item/delete_gallery_item) — множество файлов на сущность
	  (фото товара): каждая загрузка добавляется под случайным именем, ничего не затирает.
	  За порядок/состав списка отвечает сама сущность (Product.images), а не storage —
	  delete_gallery_item просто удаляет файл по пути немедленно, без compensate(), т.к.
	  вызывается уже после того, как соответствующая запись в БД сама успешно закоммитилась.

	Диск и БД — два разных ресурса, между ними нет общей транзакции. save_slot пишет новый
	файл под временным именем и delete_slot ничего не трогает сразу — оба лишь регистрируют
	действие на `self`, которое `compensate()` применяет только после того, как последующая
	работа с БД реально успела пройти: старый файл заменяется/удаляется только на успехе, а на
	падении убирается только временный файл, и старый остаётся нетронутым. Один экземпляр
	сервиса создаётся на запрос (см. api/dependencies.py), так что состояние на `self` не
	течёт между запросами.
	"""

	def __init__(self, root: Path | None = None):
		self.root = root or Path(settings.storage.dir)
		self._on_success: list[Callable[[], None]] = []
		self._on_failure: list[Callable[[], None]] = []

	def validate(
		self,
		*,
		content_type: str | None,
		content: bytes,
		allowed_types: set[str],
		max_size: int,
	) -> None:
		if content_type not in allowed_types:
			raise BadRequestError("Unsupported image type", content_type=content_type)
		if len(content) > max_size:
			raise BadRequestError("Image is too large", max_size=max_size)

	def _ext_for(self, content_type: str | None) -> str:
		return _CONTENT_TYPE_EXT.get(content_type or "", "bin")

	def _process(self, content: bytes) -> bytes:
		"""content_type из заголовка запроса клиент может подделать — единственная реальная
		проверка, что это действительно изображение (а не битый файл или произвольные байты
		под чужим content_type), это попытка его декодировать."""
		try:
			return process_image(content)
		except Exception as e:
			raise BadRequestError("Invalid or corrupted image file") from e

	def save_slot(
		self,
		*,
		scope: str,
		field: str,
		content: bytes,
		content_type: str | None,
		process: bool = True,
	) -> str:
		"""
		Stages the new value of `field` under a temp name. The old file (any extension) is
		only replaced once the surrounding compensate() block succeeds; on failure only the
		temp file is discarded and the old file is left exactly as it was.
		"""
		dest_dir = self.root / scope
		dest_dir.mkdir(parents=True, exist_ok=True)

		if process:
			content = self._process(content)
			ext = "webp"
		else:
			ext = self._ext_for(content_type)

		final_path = dest_dir / f"{field}.{ext}"
		tmp_path = dest_dir / f".{field}.tmp.{uuid.uuid4().hex}"
		tmp_path.write_bytes(content)

		def commit() -> None:
			tmp_path.rename(final_path)
			for old in dest_dir.glob(f"{field}.*"):
				if old != final_path:
					old.unlink(missing_ok=True)

		self._on_success.append(commit)
		self._on_failure.append(lambda: tmp_path.unlink(missing_ok=True))
		# `field.{ext}` is the same filename on every replacement, so without a cache-busting
		# query param the URL is byte-identical across uploads and browsers (iOS Safari's
		# heuristic caching especially) keep serving the old image instead of the new bytes.
		return f"/storage/{scope}/{final_path.name}?v={uuid.uuid4().hex[:8]}"

	def delete_slot(self, *, scope: str, field: str) -> None:
		"""Defers the actual removal to a successful compensate() block — same guarantee as
		save_slot's replace path: if the surrounding DB write fails, the file is untouched."""
		dest_dir = self.root / scope

		def commit() -> None:
			for old in dest_dir.glob(f"{field}.*"):
				old.unlink(missing_ok=True)

		self._on_success.append(commit)

	def save_gallery_item(
		self,
		*,
		scope: str,
		content: bytes,
		content_type: str | None,
		process: bool = True,
	) -> str:
		"""Добавляет файл в `scope` под случайным именем, не затрагивая существующие файлы.
		Никогда ничего не заменяет/не удаляет, поэтому пишет сразу и нуждается в отмене
		только если упадёт сам compensate()-блок."""
		dest_dir = self.root / scope
		dest_dir.mkdir(parents=True, exist_ok=True)

		if process:
			content = self._process(content)
			ext = "webp"
		else:
			ext = self._ext_for(content_type)

		file_name = f"{uuid.uuid4().hex}.{ext}"
		dest = dest_dir / file_name
		dest.write_bytes(content)
		self._on_failure.append(lambda: dest.unlink(missing_ok=True))
		return f"/storage/{scope}/{file_name}"

	def delete_gallery_item(self, path: str) -> None:
		"""Удаляет ранее выданный файл немедленно, по любому /storage/... URL, который выдал
		этот сервис (query-часть, если есть, в имени файла на диске не участвует и отбрасывается).
		Без стадирования через compensate(), в отличие от delete_slot: вызывающий код использует
		это уже после того, как его собственная запись в БД успешно закоммитилась, так что
		откатывать нечего, если сам unlink не удастся. Молча не делает ничего, если файла уже нет."""
		file_path = self.root / path.split("?", 1)[0].removeprefix("/storage/")
		file_path.unlink(missing_ok=True)

	@contextmanager
	def compensate(self) -> Generator[None, None, None]:
		"""Оборачивает работу с БД, которая следует за save_slot/delete_slot, сделанными выше по
		коду. На успехе применяет все отложенные save_slot/delete_slot изменения (старый файл
		заменяется/удаляется только сейчас). На ошибке — BaseException, а не Exception, т.к.
		отменённый запрос (asyncio.CancelledError) тоже должен откатываться — отменяет каждый
		отложенный временный файл/новый элемент галереи вместо применения, оставляя прежние файлы
		нетронутыми, затем перевыбрасывает исключение."""
		try:
			yield
		except BaseException:
			for undo in reversed(self._on_failure):
				undo()
			raise
		else:
			for commit in self._on_success:
				commit()
		finally:
			self._on_success.clear()
			self._on_failure.clear()
