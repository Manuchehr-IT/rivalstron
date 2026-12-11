from fastapi import APIRouter, Depends, File, UploadFile

from src.api.dependencies import require_admin
from src.api.v1.settings import schemas
from src.api.v1.settings.dependencies import provide_update_settings, provide_update_settings_image
from src.api.v1.settings.mappers import SettingsMapper, UpdateSettingsMapper
from src.application.settings.commands import UpdateSettingsImageCommand
from src.application.settings.use_cases import UpdateSettings, UpdateSettingsImage
from src.domain.settings.entities import SiteImageSlot

router = APIRouter(prefix="/settings", tags=["Settings"], dependencies=[Depends(require_admin)])


@router.put("", response_model=schemas.SettingsResponse)
async def update_settings_endpoint(
	request: schemas.UpdateSettingsRequest,
	update_settings: UpdateSettings = Depends(provide_update_settings),
):
	command = UpdateSettingsMapper.to_command(request)
	result_dto = await update_settings.execute(command)
	return SettingsMapper.to_response(result_dto)

@router.put("/images/{slot}", response_model=schemas.SettingsResponse)
async def set_settings_image_endpoint(
	slot: SiteImageSlot,
	file: UploadFile = File(...),
	update_image: UpdateSettingsImage = Depends(provide_update_settings_image),
):
	content = await file.read()
	command = UpdateSettingsImageCommand(slot=slot, content=content, content_type=file.content_type)
	result_dto = await update_image.execute(command)
	return SettingsMapper.to_response(result_dto)

@router.delete("/images/{slot}", response_model=schemas.SettingsResponse)
async def remove_settings_image_endpoint(
	slot: SiteImageSlot,
	update_image: UpdateSettingsImage = Depends(provide_update_settings_image),
):
	command = UpdateSettingsImageCommand(slot=slot, content=None, content_type=None)
	result_dto = await update_image.execute(command)
	return SettingsMapper.to_response(result_dto)
