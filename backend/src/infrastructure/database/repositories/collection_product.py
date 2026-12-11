from uuid import UUID

from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from src.infrastructure.database.models import CollectionProductModel


class CollectionProductRepository:
	"""Чистое управление включением товара в коллекцию — без доменной сущности, у самой связи
	нет жизненного цикла помимо факта наличия строки. Обе операции идемпотентны: повторное
	включение уже включённого товара и удаление отсутствующей связи — не ошибка, а no-op
	(UI дёргает "включить"/"убрать" без проверки текущего состояния). Порядок отображения товаров
	в коллекции определяется собственным приоритетом товара (ProductModel.priority), а не этой
	связью — у включения в коллекцию нет своей позиции."""

	def __init__(self, session: AsyncSession):
		self.session = session

	async def add(self, collection_id: UUID, product_id: UUID) -> None:
		stmt = (
			insert(CollectionProductModel)
			.values(collection_id=collection_id, product_id=product_id)
			.on_conflict_do_nothing()
		)
		await self.session.execute(stmt)
		await self.session.flush()

	async def remove(self, collection_id: UUID, product_id: UUID) -> None:
		stmt = delete(CollectionProductModel).where(
			CollectionProductModel.collection_id == collection_id,
			CollectionProductModel.product_id == product_id,
		)
		await self.session.execute(stmt)
		await self.session.flush()

	async def remove_all_for_product(self, product_id: UUID) -> None:
		await self.session.execute(delete(CollectionProductModel).where(CollectionProductModel.product_id == product_id))
		await self.session.flush()

	async def remove_all_for_collection(self, collection_id: UUID) -> None:
		await self.session.execute(delete(CollectionProductModel).where(CollectionProductModel.collection_id == collection_id))
		await self.session.flush()
