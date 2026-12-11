from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Self
from uuid import UUID, uuid4

from src.core.validation import ensure_bounded_text, ensure_in_range

DEFAULT_PRIORITY = 10


@dataclass
class Collection:
	id: UUID
	brand_id: UUID
	name: str
	priority: int
	is_visible: bool
	created_at: datetime
	updated_at: datetime

	@classmethod
	def create(
		cls,
		brand_id: UUID,
		name: str,
		is_visible: bool,
	) -> Self:
		ensure_bounded_text(name, field="name")
		now = datetime.now(UTC)
		return cls(
			id=uuid4(),
			brand_id=brand_id,
			name=name,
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
		priority: int,
		is_visible: bool,
	) -> None:
		ensure_bounded_text(name, field="name")
		ensure_in_range(priority, field="priority")
		self.brand_id = brand_id
		self.name = name
		self.priority = priority
		self.is_visible = is_visible
		self._touch()

	def _touch(self):
		self.updated_at = datetime.now(UTC)
