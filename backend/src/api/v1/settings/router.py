from fastapi import APIRouter

from .endpoints import router as settings_admin_router
from .read import router as settings_read_router

router = APIRouter()

router.include_router(settings_read_router)
router.include_router(settings_admin_router)
