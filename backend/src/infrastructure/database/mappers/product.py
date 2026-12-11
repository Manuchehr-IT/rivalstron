from uuid import UUID

from src.domain.product.entities import Product, ProductImage
from src.infrastructure.database.models import ProductImageModel, ProductModel


class ProductMapper:
	@staticmethod
	def to_domain(model: ProductModel, images: list[ProductImageModel]) -> Product:
		return Product(
			id=model.id,
			brand_id=model.brand_id,
			name=model.name,
			short_description=model.short_description,
			long_description=model.long_description,
			variants=model.variants,
			priority=model.priority,
			is_visible=model.is_visible,
			created_at=model.created_at,
			updated_at=model.updated_at,
			images=[ProductImageMapper.to_domain(image) for image in images],
		)

	@staticmethod
	def to_model(product: Product) -> ProductModel:
		return ProductModel(
			id=product.id,
			brand_id=product.brand_id,
			name=product.name,
			short_description=product.short_description,
			long_description=product.long_description,
			variants=product.variants,
			priority=product.priority,
			is_visible=product.is_visible,
			created_at=product.created_at,
			updated_at=product.updated_at,
		)

class ProductImageMapper:
	@staticmethod
	def to_domain(model: ProductImageModel) -> ProductImage:
		return ProductImage(
			id=model.id,
			url=model.url,
			alt=model.alt,
			sort_order=model.sort_order,
		)

	@staticmethod
	def to_model(image: ProductImage, product_id: UUID) -> ProductImageModel:
		return ProductImageModel(
			id=image.id,
			product_id=product_id,
			url=image.url,
			alt=image.alt,
			sort_order=image.sort_order,
		)
