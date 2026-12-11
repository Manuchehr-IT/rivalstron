import uuid
from datetime import datetime

from sqlalchemy import UUID, Boolean, DateTime, ForeignKey, Index, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from src.infrastructure.database import Base, IdMixin, TimestampMixin


class CollectionModel(Base, IdMixin, TimestampMixin):
	__tablename__ = "collections"

	brand_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("brands.id", ondelete="CASCADE"))

	name: Mapped[str] = mapped_column(String, nullable=False)
	priority: Mapped[int] = mapped_column(Integer, server_default="10", nullable=False)
	is_visible: Mapped[bool] = mapped_column(Boolean, server_default="true", nullable=False)

	__table_args__ = (
		UniqueConstraint("brand_id", "name", name="uq_collection_brand_name"),
	)

class CollectionProductModel(Base):
	__tablename__ = "collection_products"

	collection_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("collections.id", ondelete="CASCADE"), primary_key=True)
	product_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), primary_key=True)

	created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

	__table_args__ = (
		Index("ix_collection_products_product_id", "product_id"),
	)
