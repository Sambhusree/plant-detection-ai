"""Scan API routes."""
from fastapi import APIRouter, Depends, Query, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.schemas.scan_schema import ScanRequest
from app.controllers.scan_controller import scan_controller
from app.models.user import User

router = APIRouter(prefix="/scan", tags=["Plant Scanning"])


@router.post("")
async def perform_scan(data: ScanRequest, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db),
                        user: User = Depends(get_current_user)):
    return await scan_controller.perform_scan(db, user, data, background_tasks)


@router.get("/history")
async def scan_history(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
                        db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    return await scan_controller.get_scan_history(db, user.id, page, page_size)


@router.get("/{scan_id}")
async def scan_detail(scan_id: str, db: AsyncSession = Depends(get_db),
                       user: User = Depends(get_current_user)):
    return await scan_controller.get_scan_detail(db, scan_id, user.id)
