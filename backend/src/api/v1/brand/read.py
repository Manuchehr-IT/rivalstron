from uuid import UUID

from fastapi import APIRouter, Depends, Query

from src.api.dependencies import is_admin_request
from src.api.v1.brand import schemas
from src.api.v1.brand.dependencies import provide_get_brand, provide_list_brands
from src.api.v1.brand.mappers import BrandMapper, GetBrandMapper, ListBrandsMapper
from src.application.brand.use_cases import GetBrand, ListBrands
from src.domain.brand.exceptions import BrandNotFoundError

router = APIRouter(prefix="/brands", tags=["Brands"])


@router.get("", response_model=schemas.ListBrandsResponse)
async def list_brands_endpoint(
	list_brands: ListBrands = Depends(provide_list_brands),
	limit: int = Query(default=100, ge=1, le=1000),
	offset: int = Query(default=0, ge=0),
	q: str | None = Query(default=None),
	sort: str | None = Query(default=None),
	is_visible: bool | None = Query(default=None),
	is_admin: bool = Depends(is_admin_request),
):
	# посетителям скрытые марки не отдаём, что бы ни пришло в ?is_visible
	query = ListBrandsMapper.to_query(
		limit=limit, offset=offset, q=q, sort=sort, is_visible=is_visible if is_admin else True
	)
	result_dto = await list_brands.execute(query)
	return ListBrandsMapper.to_response(result_dto)

@router.get("/{brand_id}", response_model=schemas.BrandResponse)
async def get_brand_endpoint(
	brand_id: UUID,
	get_brand: GetBrand = Depends(provide_get_brand),
	is_admin: bool = Depends(is_admin_request),
):
	query = GetBrandMapper.to_query(id=brand_id)
	result_dto = await get_brand.execute(query)
	if not is_admin and not result_dto.is_visible:
		raise BrandNotFoundError(id=str(brand_id))
	return BrandMapper.to_response(result_dto)
