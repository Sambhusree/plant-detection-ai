"""Treatment API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.controllers.treatment_controller import treatment_controller
from app.models.user import User

router = APIRouter(prefix="/treatment", tags=["Treatment Plans"])


@router.get("/scan/{scan_id}")
async def get_treatment_plan(scan_id: str, db: AsyncSession = Depends(get_db),
                              user: User = Depends(get_current_user)):
    return await treatment_controller.get_treatment_plan(db, scan_id, user.id)


@router.get("")
async def get_user_treatments(db: AsyncSession = Depends(get_db),
                               user: User = Depends(get_current_user)):
    return await treatment_controller.get_user_treatments(db, user.id)
