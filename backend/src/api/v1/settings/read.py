from fastapi import APIRouter, Depends

from src.api.v1.settings import schemas
from src.api.v1.settings.dependencies import provide_get_settings
from src.api.v1.settings.mappers import SettingsMapper
from src.application.settings.use_cases import GetSettings

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=schemas.SettingsResponse)
async def get_settings_endpoint(
	get_settings: GetSettings = Depends(provide_get_settings),
):
	result_dto = await get_settings.execute()
	return SettingsMapper.to_response(result_dto)
