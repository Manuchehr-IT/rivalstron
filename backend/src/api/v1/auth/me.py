from fastapi import APIRouter, Depends

from src.api.dependencies import require_admin

from . import schemas

router = APIRouter(prefix="/auth", tags=["Auth"], dependencies=[Depends(require_admin)])


@router.get("/me", response_model=schemas.MeResponse)
async def me_endpoint(username: str = Depends(require_admin)):
	return schemas.MeResponse(username=username)
