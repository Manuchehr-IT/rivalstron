import builtins
from collections import defaultdict
from uuid import UUID

from sqlalchemy import delete, exists, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.sorting import SortField
from src.domain.product.entities import Product
from src.domain.product.exceptions import ProductAlreadyExistsError, ProductNotFoundError
from src.infrastructure.database.mappers.product import ProductImageMapper, ProductMapper
from src.infrastructure.database.models import BrandModel, CollectionProductModel, ProductImageModel, ProductModel
from src.infrastructure.database.utils import LIKE_ESCAPE, SelectT, SortColumns, apply_sort, like_contains


class ProductRepository:
	def __init__(self, session: AsyncSession):
		self.session = session

	async def _find_model(self, id: UUID) -> ProductModel | None:
		result = await self.session.execute(
			select(ProductModel).where(ProductModel.id == id)
		)
		return result.scalar_one_or_none()

	async def _get_model(self, id: UUID) -> ProductModel:
		model = await self._find_model(id)
		if not model:
			raise ProductNotFoundError(id=str(id))
		return model

	async def _find_images(self, product_id: UUID) -> builtins.list[ProductImageModel]:
		result = await self.session.execute(
			select(ProductImageModel)
			.where(ProductImageModel.product_id == product_id)
			.order_by(ProductImageModel.sort_order)
		)
		return list(result.scalars().all())

	async def _images_by_product_ids(
		self, product_ids: builtins.list[UUID]
	) -> dict[UUID, builtins.list[ProductImageModel]]:
		if not product_ids:
			return {}
		result = await self.session.execute(
			select(ProductImageModel)
			.where(ProductImageModel.product_id.in_(product_ids))
			.order_by(ProductImageModel.sort_order)
		)
		grouped: dict[UUID, builtins.list[ProductImageModel]] = defaultdict(list)
		for image in result.scalars().all():
			grouped[image.product_id].append(image)
		return grouped

	async def _sync_images(self, product: Product) -> None:
		await self.session.execute(
			delete(ProductImageModel).where(ProductImageModel.product_id == product.id)
		)
		if product.images:
			self.session.add_all(
				[ProductImageMapper.to_model(image, product.id) for image in product.images]
			)
		await self.session.flush()

	async def add(self, product: Product) -> None:
		model = ProductMapper.to_model(product)
		self.session.add(model)

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_product_brand_name" in error_text:
				raise ProductAlreadyExistsError(brand_id=str(product.brand_id), name=product.name) from e
			raise

		if product.images:
			self.session.add_all(
				[ProductImageMapper.to_model(image, product.id) for image in product.images]
			)
			await self.session.flush()

	async def exists(self, id: UUID) -> bool:
		result = await self.session.execute(
			select(exists().where(ProductModel.id == id))
		)
		return bool(result.scalar())

	async def find(self, id: UUID) -> Product | None:
		model = await self._find_model(id)
		if not model:
			return None
		images = await self._find_images(id)
		return ProductMapper.to_domain(model, images)

	async def get(self, id: UUID) -> Product:
		model = await self._get_model(id)
		images = await self._find_images(id)
		return ProductMapper.to_domain(model, images)

	async def update(self, product: Product) -> None:
		model = await self._get_model(product.id)
		model.brand_id = product.brand_id
		model.name = product.name
		model.short_description = product.short_description
		model.long_description = product.long_description
		model.variants = product.variants
		model.priority = product.priority
		model.is_visible = product.is_visible
		model.updated_at = product.updated_at

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_product_brand_name" in error_text:
				raise ProductAlreadyExistsError(brand_id=str(product.brand_id), name=product.name) from e
			raise

		await self._sync_images(product)

	async def delete(self, id: UUID) -> None:
		model = await self._get_model(id)
		await self.session.delete(model)
		await self.session.flush()

	def _apply_filters(
		self,
		stmt: SelectT,
		q: str | None,
		brand_id: UUID | None,
		collection_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> SelectT:
		if q:
			pattern = like_contains(q)
			stmt = stmt.where(
				ProductModel.name.ilike(pattern, escape=LIKE_ESCAPE),
			)
		if brand_id is not None:
			stmt = stmt.where(ProductModel.brand_id == brand_id)
		if collection_id is not None:
			# Коллекция — это включение (many-to-many через collection_products), а не колонка
			# на товаре, поэтому join через таблицу связи, а не прямое сравнение.
			stmt = stmt.join(CollectionProductModel, CollectionProductModel.product_id == ProductModel.id).where(
				CollectionProductModel.collection_id == collection_id
			)
		if is_visible is not None:
			stmt = stmt.where(ProductModel.is_visible == is_visible)
		if brand_visible_only:
			stmt = stmt.where(ProductModel.brand_id.in_(select(BrandModel.id).where(BrandModel.is_visible.is_(True))))
		return stmt

	_SORT_COLUMNS: SortColumns = {
		"name": ProductModel.name,
		"is_visible": ProductModel.is_visible,
		"created_at": ProductModel.created_at,
	}

	async def list(
		self,
		limit: int,
		offset: int,
		q: str | None,
		sort: list[SortField],
		brand_id: UUID | None,
		collection_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> list[Product]:
		stmt = self._apply_filters(select(ProductModel), q, brand_id, collection_id, is_visible, brand_visible_only)
		# По умолчанию (без явного ?sort=) — собственный приоритет товара, тот же что и в общем
		# списке марки; принадлежность коллекции — это только фильтр, а не отдельная ось сортировки.
		# Выше приоритет = выше в списке; при равном (а по умолчанию у всех 10) — новые сначала.
		stmt = apply_sort(stmt, self._SORT_COLUMNS, sort, ProductModel.priority.desc())
		stmt = stmt.order_by(ProductModel.created_at.desc())
		stmt = stmt.limit(limit).offset(offset)
		result = await self.session.execute(stmt)
		models = result.scalars().all()
		images_by_product = await self._images_by_product_ids([m.id for m in models])
		return [ProductMapper.to_domain(model, images_by_product.get(model.id, [])) for model in models]

	async def list_by_ids(self, ids: builtins.list[UUID]) -> builtins.list[Product]:
		if not ids:
			return []
		result = await self.session.execute(
			select(ProductModel).where(ProductModel.id.in_(ids))
		)
		models = result.scalars().all()
		images_by_product = await self._images_by_product_ids([m.id for m in models])
		return [ProductMapper.to_domain(m, images_by_product.get(m.id, [])) for m in models]

	async def count(
		self,
		q: str | None,
		brand_id: UUID | None,
		collection_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> int:
		stmt = self._apply_filters(
			select(func.count()).select_from(ProductModel), q, brand_id, collection_id, is_visible, brand_visible_only
		)
		result = await self.session.execute(stmt)
		return result.scalar_one()
