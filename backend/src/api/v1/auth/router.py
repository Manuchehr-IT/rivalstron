from fastapi import APIRouter

from .endpoints import router as auth_router
from .me import router as me_router

router = APIRouter()

router.include_router(auth_router)
router.include_router(me_router)
