from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Self
from uuid import UUID, uuid4

from src.core.validation import ensure_bounded_text, ensure_in_range

DEFAULT_PRIORITY = 10


@dataclass
class Brand:
	id: UUID
	name: str
	description: str | None
	image_url: str | None
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

	@classmethod
	def create(
		cls,
		name: str,
		description: str | None,
		is_visible: bool,
	) -> Self:
		ensure_bounded_text(name, field="name")
		now = datetime.now(UTC)
		return cls(
			id=uuid4(),
			name=name,
			description=description,
			image_url=None,
			priority=DEFAULT_PRIORITY,
			is_visible=is_visible,
			created_at=now,
			updated_at=now,
		)

	def update(
		self,
		*,
		name: str,
		description: str | None,
		priority: int,
		is_visible: bool,
	) -> None:
		ensure_bounded_text(name, field="name")
		ensure_in_range(priority, field="priority")
		self.name = name
		self.description = description
		self.priority = priority
		self.is_visible = is_visible
		self._touch()

	def set_image(self, url: str | None) -> None:
		self.image_url = url
		self._touch()

	def _touch(self):
		self.updated_at = datetime.now(UTC)
