from uuid import UUID

from fastapi import APIRouter, Depends, Query

from src.api.dependencies import is_admin_request
from src.api.v1.brand.dependencies import provide_get_brand
from src.api.v1.brand.mappers import GetBrandMapper
from src.api.v1.collection.dependencies import provide_get_collection
from src.api.v1.collection.mappers import GetCollectionMapper
from src.api.v1.product import schemas
from src.api.v1.product.dependencies import provide_get_product, provide_list_products
from src.api.v1.product.mappers import GetProductMapper, ListProductsMapper, ProductMapper
from src.application.brand.use_cases import GetBrand
from src.application.collection.use_cases import GetCollection
from src.application.product.use_cases import GetProduct, ListProducts
from src.domain.collection.exceptions import CollectionNotFoundError
from src.domain.product.exceptions import ProductNotFoundError

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=schemas.ListProductsResponse)
async def list_products_endpoint(
	list_products: ListProducts = Depends(provide_list_products),
	limit: int = Query(default=100, ge=1, le=1000),
	offset: int = Query(default=0, ge=0),
	q: str | None = Query(default=None),
	sort: str | None = Query(default=None),
	brand_id: UUID | None = Query(default=None),
	collection_id: UUID | None = Query(default=None),
	is_visible: bool | None = Query(default=None),
	get_collection: GetCollection = Depends(provide_get_collection),
	get_brand: GetBrand = Depends(provide_get_brand),
	is_admin: bool = Depends(is_admin_request),
):
	# Товары скрытой/несуществующей коллекции посетителям не отдаём — так же, как саму коллекцию.
	if collection_id is not None and not is_admin:
		collection_dto = await get_collection.execute(GetCollectionMapper.to_query(id=collection_id))
		brand_dto = await get_brand.execute(GetBrandMapper.to_query(id=collection_dto.brand_id))
		if not collection_dto.is_visible or not brand_dto.is_visible:
			raise CollectionNotFoundError(id=str(collection_id))
	query = ListProductsMapper.to_query(
		limit=limit,
		offset=offset,
		q=q,
		sort=sort,
		brand_id=brand_id,
		collection_id=collection_id,
		is_visible=is_visible if is_admin else True,
		brand_visible_only=not is_admin,
	)
	result_dto = await list_products.execute(query)
	return ListProductsMapper.to_response(result_dto)

@router.get("/{product_id}", response_model=schemas.ProductResponse)
async def get_product_endpoint(
	product_id: UUID,
	get_product: GetProduct = Depends(provide_get_product),
	get_brand: GetBrand = Depends(provide_get_brand),
	is_admin: bool = Depends(is_admin_request),
):
	query = GetProductMapper.to_query(id=product_id)
	result_dto = await get_product.execute(query)
	if not is_admin:
		brand_dto = await get_brand.execute(GetBrandMapper.to_query(id=result_dto.brand_id))
		if not result_dto.is_visible or not brand_dto.is_visible:
			raise ProductNotFoundError(id=str(product_id))
	return ProductMapper.to_response(result_dto)
