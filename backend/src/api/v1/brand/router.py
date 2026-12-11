from fastapi import APIRouter

from .endpoints import router as brand_admin_router
from .read import router as brand_read_router

router = APIRouter()

router.include_router(brand_read_router)
router.include_router(brand_admin_router)
