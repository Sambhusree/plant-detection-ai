"""Notifications API routes."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.schemas.notification_schema import MarkReadRequest
from app.controllers.notification_controller import notification_controller
from app.models.user import User

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("")
async def get_notifications(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
                              db: AsyncSession = Depends(get_db),
                              user: User = Depends(get_current_user)):
    return await notification_controller.get_notifications(db, user.id, page, page_size)


@router.post("/mark-read")
async def mark_as_read(data: MarkReadRequest, db: AsyncSession = Depends(get_db),
                        user: User = Depends(get_current_user)):
    return await notification_controller.mark_as_read(db, data.notification_ids, user.id)
