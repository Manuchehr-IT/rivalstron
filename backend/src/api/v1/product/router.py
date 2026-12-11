from fastapi import APIRouter

from .endpoints import router as product_admin_router
from .read import router as product_read_router

router = APIRouter()

router.include_router(product_read_router)
router.include_router(product_admin_router)
