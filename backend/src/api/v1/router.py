from fastapi import APIRouter

from .auth.router import router as auth_router
from .brand.router import router as brand_router
from .collection.router import router as collection_router
from .product.router import router as product_router
from .settings.router import router as settings_router

router = APIRouter(prefix="/v1")

router.include_router(auth_router)
router.include_router(brand_router)
router.include_router(collection_router)
router.include_router(product_router)
router.include_router(settings_router)
