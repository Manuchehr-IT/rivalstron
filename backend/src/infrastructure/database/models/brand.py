from sqlalchemy import Boolean, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from src.infrastructure.database import Base, IdMixin, TimestampMixin


class BrandModel(Base, IdMixin, TimestampMixin):
	__tablename__ = "brands"

	name: Mapped[str] = mapped_column(String, nullable=False)
	description: Mapped[str | None] = mapped_column(Text, nullable=True)
	image_url: Mapped[str | None] = mapped_column(String, nullable=True)
	priority: Mapped[int] = mapped_column(Integer, server_default="10", nullable=False)
	is_visible: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)

	__table_args__ = (
		UniqueConstraint("name", name="uq_brand_name"),
	)
