from fastapi import APIRouter

from .endpoints import router as collection_admin_router
from .read import router as collection_read_router

router = APIRouter()

router.include_router(collection_read_router)
router.include_router(collection_admin_router)
