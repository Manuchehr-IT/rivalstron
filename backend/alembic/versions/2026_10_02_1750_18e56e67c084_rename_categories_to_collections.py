"""rename categories to collections

Revision ID: 18e56e67c084
Revises: acde0dda8dc8
Create Date: 2026-10-02 17:50:36.929477

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "18e56e67c084"
down_revision: Union[str, Sequence[str], None] = "acde0dda8dc8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.rename_table("categories", "collections")
    op.execute("ALTER TABLE collections RENAME CONSTRAINT categories_pkey TO collections_pkey")
    op.execute("ALTER TABLE collections RENAME CONSTRAINT uq_category_brand_name TO uq_collection_brand_name")
    op.execute("ALTER TABLE collections RENAME CONSTRAINT categories_brand_id_fkey TO collections_brand_id_fkey")

    op.rename_table("category_products", "collection_products")
    op.alter_column("collection_products", "category_id", new_column_name="collection_id")
    op.execute("ALTER TABLE collection_products RENAME CONSTRAINT category_products_pkey TO collection_products_pkey")
    op.execute(
        "ALTER TABLE collection_products RENAME CONSTRAINT "
        "category_products_category_id_fkey TO collection_products_collection_id_fkey"
    )
    op.execute(
        "ALTER TABLE collection_products RENAME CONSTRAINT "
        "category_products_product_id_fkey TO collection_products_product_id_fkey"
    )
    op.execute("ALTER INDEX ix_category_products_product_id RENAME TO ix_collection_products_product_id")


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("ALTER INDEX ix_collection_products_product_id RENAME TO ix_category_products_product_id")
    op.execute(
        "ALTER TABLE collection_products RENAME CONSTRAINT "
        "collection_products_product_id_fkey TO category_products_product_id_fkey"
    )
    op.execute(
        "ALTER TABLE collection_products RENAME CONSTRAINT "
        "collection_products_collection_id_fkey TO category_products_category_id_fkey"
    )
    op.execute("ALTER TABLE collection_products RENAME CONSTRAINT collection_products_pkey TO category_products_pkey")
    op.alter_column("collection_products", "collection_id", new_column_name="category_id")
    op.rename_table("collection_products", "category_products")

    op.execute("ALTER TABLE collections RENAME CONSTRAINT collections_brand_id_fkey TO categories_brand_id_fkey")
    op.execute("ALTER TABLE collections RENAME CONSTRAINT uq_collection_brand_name TO uq_category_brand_name")
    op.execute("ALTER TABLE collections RENAME CONSTRAINT collections_pkey TO categories_pkey")
    op.rename_table("collections", "categories")
