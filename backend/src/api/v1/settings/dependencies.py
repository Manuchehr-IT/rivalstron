from fastapi import Depends

from src.api.dependencies import get_file_storage, get_uow
from src.application.settings.use_cases import GetSettings, UpdateSettings, UpdateSettingsImage
from src.infrastructure.database import UnitOfWork
from src.infrastructure.storage import FileStorageService


def provide_get_settings(uow: UnitOfWork = Depends(get_uow)) -> GetSettings:
	return GetSettings(uow)

def provide_update_settings(uow: UnitOfWork = Depends(get_uow)) -> UpdateSettings:
	return UpdateSettings(uow)

def provide_update_settings_image(
	uow: UnitOfWork = Depends(get_uow),
	storage: FileStorageService = Depends(get_file_storage),
) -> UpdateSettingsImage:
	return UpdateSettingsImage(uow, storage)
