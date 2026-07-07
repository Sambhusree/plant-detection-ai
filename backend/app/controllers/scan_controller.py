"""Scan controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import BackgroundTasks
from app.schemas.scan_schema import ScanRequest
from app.services.internal.scan_service import scan_service
from app.utils.response import success_response
from app.models.user import User


class ScanController:
    async def perform_scan(self, db: AsyncSession, user: User, data: ScanRequest, background_tasks: BackgroundTasks):
        result = await scan_service.perform_scan(
            db, user, data.image_base64, data.latitude, data.longitude, data.user_plant_id, background_tasks
        )
        return success_response(data=result, message="Scan completed", status_code=201)

    async def get_scan_history(self, db: AsyncSession, user_id: str,
                                page: int = 1, page_size: int = 20):
        result = await scan_service.get_scan_history(db, user_id, page, page_size)
        return success_response(data=result)

    async def get_scan_detail(self, db: AsyncSession, scan_id: str, user_id: str):
        result = await scan_service.get_scan_detail(db, scan_id, user_id)
        return success_response(data=result)

scan_controller = ScanController()
