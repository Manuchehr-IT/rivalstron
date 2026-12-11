import builtins
from uuid import UUID

from sqlalchemy import exists, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.sorting import SortField
from src.domain.collection.entities import Collection
from src.domain.collection.exceptions import CollectionAlreadyExistsError, CollectionNotFoundError
from src.infrastructure.database.mappers.collection import CollectionMapper
from src.infrastructure.database.models import BrandModel, CollectionModel
from src.infrastructure.database.utils import LIKE_ESCAPE, SelectT, SortColumns, apply_sort, like_contains


class CollectionRepository:
	def __init__(self, session: AsyncSession):
		self.session = session

	async def _find_model(self, id: UUID) -> CollectionModel | None:
		result = await self.session.execute(
			select(CollectionModel).where(CollectionModel.id == id)
		)
		return result.scalar_one_or_none()

	async def _get_model(self, id: UUID) -> CollectionModel:
		model = await self._find_model(id)
		if not model:
			raise CollectionNotFoundError(id=str(id))
		return model

	async def add(self, collection: Collection) -> None:
		model = CollectionMapper.to_model(collection)
		self.session.add(model)

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_collection_brand_name" in error_text:
				raise CollectionAlreadyExistsError(brand_id=str(collection.brand_id), name=collection.name) from e
			raise

	async def exists(self, id: UUID) -> bool:
		result = await self.session.execute(
			select(exists().where(CollectionModel.id == id))
		)
		return bool(result.scalar())

	async def find(self, id: UUID) -> Collection | None:
		model = await self._find_model(id)
		return CollectionMapper.to_domain(model) if model else None

	async def get(self, id: UUID) -> Collection:
		model = await self._get_model(id)
		return CollectionMapper.to_domain(model)

	async def update(self, collection: Collection) -> None:
		model = await self._get_model(collection.id)
		model.brand_id = collection.brand_id
		model.name = collection.name
		model.priority = collection.priority
		model.is_visible = collection.is_visible
		model.updated_at = collection.updated_at

		try:
			await self.session.flush()
		except IntegrityError as e:
			error_text = str(e.orig)
			if "uq_collection_brand_name" in error_text:
				raise CollectionAlreadyExistsError(brand_id=str(collection.brand_id), name=collection.name) from e
			raise

	async def delete(self, id: UUID) -> None:
		model = await self._get_model(id)
		await self.session.delete(model)
		await self.session.flush()

	def _apply_filters(
		self,
		stmt: SelectT,
		q: str | None,
		brand_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> SelectT:
		if q:
			pattern = like_contains(q)
			stmt = stmt.where(
				CollectionModel.name.ilike(pattern, escape=LIKE_ESCAPE),
			)
		if brand_id is not None:
			stmt = stmt.where(CollectionModel.brand_id == brand_id)
		if is_visible is not None:
			stmt = stmt.where(CollectionModel.is_visible == is_visible)
		if brand_visible_only:
			stmt = stmt.where(CollectionModel.brand_id.in_(select(BrandModel.id).where(BrandModel.is_visible.is_(True))))
		return stmt

	_SORT_COLUMNS: SortColumns = {
		"name": CollectionModel.name,
		"is_visible": CollectionModel.is_visible,
		"created_at": CollectionModel.created_at,
	}

	async def list(
		self,
		limit: int,
		offset: int,
		q: str | None,
		sort: list[SortField],
		brand_id: UUID | None,
		is_visible: bool | None,
		brand_visible_only: bool = False,
	) -> list[Collection]:
		stmt = self._apply_filters(select(CollectionModel), q, brand_id, is_visible, brand_visible_only)
		# По умолчанию (без явного ?sort=) — приоритет куратора, выше приоритет = выше в списке;
		# при равном приоритете (а по умолчанию у всех 10) — новые сначала.
		stmt = apply_sort(stmt, self._SORT_COLUMNS, sort, CollectionModel.priority.desc())
		stmt = stmt.order_by(CollectionModel.created_at.desc())
		stmt = stmt.limit(limit).offset(offset)
		result = await self.session.execute(stmt)
		return [CollectionMapper.to_domain(model) for model in result.scalars().all()]

	async def list_by_ids(self, ids: builtins.list[UUID]) -> builtins.list[Collection]:
		if not ids:
			return []
		result = await self.session.execute(
			select(CollectionModel).where(CollectionModel.id.in_(ids))
		)
		return [CollectionMapper.to_domain(m) for m in result.scalars().all()]

	async def count(
		self, q: str | None, brand_id: UUID | None, is_visible: bool | None, brand_visible_only: bool = False
	) -> int:
		stmt = self._apply_filters(
			select(func.count()).select_from(CollectionModel), q, brand_id, is_visible, brand_visible_only
		)
		result = await self.session.execute(stmt)
		return result.scalar_one()
