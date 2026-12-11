import html
import re
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum
from uuid import UUID

from src.core.validation import ensure_bounded_text
from src.domain.settings.exceptions import InvalidMapEmbedUrlError

MAX_PHONE_LENGTH = 32
MAX_EMAIL_LENGTH = 255
MAX_ADDRESS_LENGTH = 255
MAX_SOCIAL_NAME_LENGTH = 32
MAX_SOCIAL_HREF_LENGTH = 255
MAX_MAP_EMBED_URL_LENGTH = 2048
_MAP_EMBED_PREFIX = "https://www.google.com/maps/embed"
_IFRAME_SRC_RE = re.compile(r"""\bsrc\s*=\s*["']([^"']+)["']""", re.IGNORECASE)


def normalize_map_embed_url(raw: str | None) -> str | None:
	"""Google Maps → «Поделиться» → «Встроить карту» отдаёт целый тег <iframe ... src="...">, а
	не ссылку — принимаем и его (берём src), и уже готовую ссылку. Пустое значение — карта не
	задана (магазин тогда строит карту по адресу). В iframe попадает только embed-URL Google:
	произвольный адрес подставлять в src нельзя."""
	if raw is None or not raw.strip():
		return None
	value = raw.strip()
	if "<iframe" in value.lower():
		match = _IFRAME_SRC_RE.search(value)
		if not match:
			raise InvalidMapEmbedUrlError()
		value = match.group(1).strip()
	value = html.unescape(value)
	if not value.startswith(_MAP_EMBED_PREFIX):
		raise InvalidMapEmbedUrlError()
	ensure_bounded_text(value, max_length=MAX_MAP_EMBED_URL_LENGTH, field="map_embed_url")
	return value


class SiteImageSlot(StrEnum):
	"""Фиксированный набор мест на сайте магазина, где админ может заменить картинку."""

	HOME_HERO = "home_hero"
	HOME_SHOWCASE = "home_showcase"
	HOME_SELLER = "home_seller"
	ABOUT_BANNER = "about_banner"
	ABOUT_SHELVES = "about_shelves"
	ABOUT_COLOR_MATCHING = "about_color_matching"
	ABOUT_PICKUP = "about_pickup"


@dataclass
class SocialLink:
	name: str
	href: str


@dataclass
class Settings:
	# Singleton — ровно одна запись на весь магазин, живёт с момента миграции (посеяна
	# дефолтными значениями), поэтому у сущности нет create() — только update().
	id: UUID
	phone: str
	email: str | None
	address: str
	address_note: str | None
	map_embed_url: str | None
	socials: list[SocialLink]
	created_at: datetime
	updated_at: datetime
	# слот -> /storage/... url; слота нет в словаре — картинка не загружена (сайт показывает запасную)
	images: dict[str, str] = field(default_factory=dict[str, str])

	def update(
		self,
		*,
		phone: str,
		email: str | None,
		address: str,
		address_note: str | None,
		map_embed_url: str | None,
		socials: list[SocialLink],
	) -> None:
		ensure_bounded_text(phone, max_length=MAX_PHONE_LENGTH, field="phone")
		if email:
			ensure_bounded_text(email, max_length=MAX_EMAIL_LENGTH, field="email")
		ensure_bounded_text(address, max_length=MAX_ADDRESS_LENGTH, field="address")
		if address_note:
			ensure_bounded_text(address_note, max_length=MAX_ADDRESS_LENGTH, field="address_note")
		map_embed_url = normalize_map_embed_url(map_embed_url)
		for social in socials:
			ensure_bounded_text(social.name, max_length=MAX_SOCIAL_NAME_LENGTH, field="social name")
			ensure_bounded_text(social.href, max_length=MAX_SOCIAL_HREF_LENGTH, field="social href")

		self.phone = phone
		self.email = email
		self.address = address
		self.address_note = address_note
		self.map_embed_url = map_embed_url
		self.socials = socials
		self._touch()

	def set_image(self, slot: SiteImageSlot, url: str | None) -> None:
		if url is None:
			self.images.pop(slot.value, None)
		else:
			self.images[slot.value] = url
		self._touch()

	def _touch(self) -> None:
		self.updated_at = datetime.now(UTC)
