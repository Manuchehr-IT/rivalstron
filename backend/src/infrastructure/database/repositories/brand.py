import builtins
from uuid import UUID

from sqlalchemy import exists, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.sorting import SortField
from src.domain.brand.entities import Brand
from src.domain.brand.exceptions import BrandAlreadyExistsError, BrandNotFoundError
from src.infrastructure.database.mappers.brand import BrandMapper
from src.infrastructure.database.models import BrandModel
from src.infrastructure.database.utils import LIKE_ESCAPE, SelectT, SortColumns, apply_sort, like_contains


class BrandRepository:
	def __init__(self, session: AsyncSession):
		self.session = session

	async def _find_model(self, id: UUID) -> BrandModel | None:
		result = await self.session.execute(
			select(BrandModel).where(BrandModel.id == id)
		)
		return result.scalar_one_or_none()

	async def _get_model(self, id: UUID) -> BrandModel:
		model = await self._find_model(id)
		if not model:
			raise BrandNotFoundError(id=str(id))
		return model

	async def add(self, brand: Brand) -> None:
		model = BrandMapper.to_model(brand)
		self.session.add(model)

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_brand_name" in error_text:
				raise BrandAlreadyExistsError(name=brand.name) from e
			raise

	async def exists(self, id: UUID) -> bool:
		result = await self.session.execute(
			select(exists().where(BrandModel.id == id))
		)
		return bool(result.scalar())

	async def find(self, id: UUID) -> Brand | None:
		model = await self._find_model(id)
		return BrandMapper.to_domain(model) if model else None

	async def get(self, id: UUID) -> Brand:
		model = await self._get_model(id)
		return BrandMapper.to_domain(model)

	async def update(self, brand: Brand) -> None:
		model = await self._get_model(brand.id)
		model.name = brand.name
		model.description = brand.description
		model.image_url = brand.image_url
		model.priority = brand.priority
		model.is_visible = brand.is_visible
		model.updated_at = brand.updated_at

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_brand_name" in error_text:
				raise BrandAlreadyExistsError(name=brand.name) from e
			raise

	async def delete(self, id: UUID) -> None:
		model = await self._get_model(id)
		await self.session.delete(model)
		await self.session.flush()

	def _apply_filters(self, stmt: SelectT, q: str | None, is_visible: bool | None) -> SelectT:
		if q:
			pattern = like_contains(q)
			stmt = stmt.where(
				BrandModel.name.ilike(pattern, escape=LIKE_ESCAPE),
			)
		if is_visible is not None:
			stmt = stmt.where(BrandModel.is_visible == is_visible)
		return stmt

	_SORT_COLUMNS: SortColumns = {
		"name": BrandModel.name,
		"is_visible": BrandModel.is_visible,
		"created_at": BrandModel.created_at,
	}

	async def list(self, limit: int, offset: int, q: str | None, sort: list[SortField], is_visible: bool | None) -> list[Brand]:
		stmt = self._apply_filters(select(BrandModel), q, is_visible)
		# По умолчанию (без явного ?sort=) — приоритет куратора, выше приоритет = выше в списке;
		# при равном приоритете (а по умолчанию у всех 10) — новые сначала.
		stmt = apply_sort(stmt, self._SORT_COLUMNS, sort, BrandModel.priority.desc())
		stmt = stmt.order_by(BrandModel.created_at.desc())
		stmt = stmt.limit(limit).offset(offset)
		result = await self.session.execute(stmt)
		return [BrandMapper.to_domain(model) for model in result.scalars().all()]

	async def list_by_ids(self, ids: builtins.list[UUID]) -> builtins.list[Brand]:
		if not ids:
			return []
		result = await self.session.execute(
			select(BrandModel).where(BrandModel.id.in_(ids))
		)
		return [BrandMapper.to_domain(m) for m in result.scalars().all()]

	async def count(self, q: str | None, is_visible: bool | None) -> int:
		stmt = self._apply_filters(select(func.count()).select_from(BrandModel), q, is_visible)
		result = await self.session.execute(stmt)
		return result.scalar_one()
