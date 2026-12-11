import uuid
from typing import Any

from sqlalchemy import UUID, Boolean, ForeignKey, Index, Integer, String, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from src.infrastructure.database import Base, IdMixin, TimestampMixin


class ProductModel(Base, IdMixin, TimestampMixin):
	__tablename__ = "products"

	brand_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("brands.id", ondelete="CASCADE"), nullable=False)

	name: Mapped[str] = mapped_column(String, nullable=False)
	short_description: Mapped[str | None] = mapped_column(String, nullable=True)
	long_description: Mapped[str | None] = mapped_column(Text, nullable=True)
	variants: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict, server_default=text("'{}'::jsonb"), nullable=False)
	priority: Mapped[int] = mapped_column(Integer, server_default="10", nullable=False)

	is_visible: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)

	__table_args__ = (
		UniqueConstraint("brand_id", "name", name="uq_product_brand_name"),
		Index("ix_products_brand_id", "brand_id"),
	)

class ProductImageModel(Base, IdMixin):
	__tablename__ = "product_images"

	product_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
	url: Mapped[str] = mapped_column(String, nullable=False)
	alt: Mapped[str | None] = mapped_column(String, nullable=True)
	sort_order: Mapped[int] = mapped_column(Integer, server_default="0", nullable=False)

	__table_args__ = (
		Index("ix_product_images_product_id", "product_id"),
	)
