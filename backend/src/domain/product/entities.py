from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any, Self
from uuid import UUID, uuid4

from src.core.validation import ensure_bounded_text, ensure_in_range
from src.domain.product.exceptions import (
	ProductImageLimitExceededError,
	ProductImageNotFoundError,
	ProductImageOrderMismatchError,
)

MAX_IMAGES = 10
DEFAULT_PRIORITY = 10


@dataclass
class ProductImage:
	id: UUID
	url: str
	alt: str | None
	sort_order: int


@dataclass
class Product:
	id: UUID
	# Коллекции по требованию заказчика необязательны — товар в первую очередь принадлежит
	# марке, а в коллекции (ноль, одна или несколько) его включают отдельно, уже после создания
	# (см. application/collection/use_cases/add_product.py). Поэтому прямая связь тут только с
	# брендом; принадлежность коллекциям — через отдельную таблицу collection_products, а не поле.
	brand_id: UUID
	name: str
	short_description: str | None
	long_description: str | None
	variants: dict[str, Any]
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime
	images: list[ProductImage] = field(default_factory=list[ProductImage])

	@classmethod
	def create(
		cls,
		brand_id: UUID,
		name: str,
		short_description: str | None,
		long_description: str | None,
		variants: dict[str, Any],
		is_visible: bool,
	) -> Self:
		ensure_bounded_text(name, field="name")
		now = datetime.now(UTC)
		return cls(
			id=uuid4(),
			brand_id=brand_id,
			name=name,
			short_description=short_description,
			long_description=long_description,
			variants=variants,
			priority=DEFAULT_PRIORITY,
			is_visible=is_visible,
			created_at=now,
			updated_at=now,
		)

	def update(
		self,
		*,
		brand_id: UUID,
		name: str,
		short_description: str | None,
		long_description: str | None,
		variants: dict[str, Any],
		priority: int,
		is_visible: bool,
	) -> None:
		ensure_bounded_text(name, field="name")
		ensure_in_range(priority, field="priority")
		self.brand_id = brand_id
		self.name = name
		self.short_description = short_description
		self.long_description = long_description
		self.variants = variants
		self.priority = priority
		self.is_visible = is_visible
		self._touch()

	def add_image(self, url: str, alt: str | None) -> ProductImage:
		if len(self.images) >= MAX_IMAGES:
			raise ProductImageLimitExceededError(limit=MAX_IMAGES)
		image = ProductImage(id=uuid4(), url=url, alt=alt, sort_order=len(self.images))
		self.images.append(image)
		self._touch()
		return image

	def remove_image(self, image_id: UUID) -> None:
		filtered = [image for image in self.images if image.id != image_id]
		if len(filtered) == len(self.images):
			raise ProductImageNotFoundError(id=str(image_id))
		self.images = filtered
		self._touch()

	def reorder_images(self, image_ids: list[UUID]) -> None:
		by_id = {image.id: image for image in self.images}
		if set(image_ids) != set(by_id):
			raise ProductImageOrderMismatchError()

		for order, image_id in enumerate(image_ids):
			by_id[image_id].sort_order = order
		self.images.sort(key=lambda image: image.sort_order)
		self._touch()

	def _touch(self):
		self.updated_at = datetime.now(UTC)
