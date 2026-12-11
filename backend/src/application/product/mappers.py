from src.application.product.dtos import ProductDTO, ProductImageDTO
from src.domain.product.entities import Product, ProductImage


class ProductMapper:
	@staticmethod
	def to_dto(product: Product) -> ProductDTO:
		return ProductDTO(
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
			images=[ProductImageMapper.to_dto(image) for image in product.images],
		)

class ProductImageMapper:
	@staticmethod
	def to_dto(image: ProductImage) -> ProductImageDTO:
		return ProductImageDTO(
			id=image.id,
			url=image.url,
			alt=image.alt,
			sort_order=image.sort_order,
		)
