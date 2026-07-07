"""Users API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.schemas.user_schema import UpdateProfileRequest, UserPreferenceRequest, UpdateLocationRequest
from app.schemas.notification_schema import RegisterFCMTokenRequest
from app.controllers.user_controller import user_controller
from app.services.internal.user_service import user_service
from app.models.user import User
from app.utils.response import success_response

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me")
async def get_profile(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    return await user_controller.get_profile(db, user)


@router.put("/me")
async def update_profile(data: UpdateProfileRequest, db: AsyncSession = Depends(get_db),
                          user: User = Depends(get_current_user)):
    return await user_controller.update_profile(db, user, data)


@router.put("/me/location")
async def update_location(data: UpdateLocationRequest, db: AsyncSession = Depends(get_db),
                           user: User = Depends(get_current_user)):
    return await user_controller.update_location(db, user, data)


@router.get("/me/preferences")
async def get_preferences(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    return await user_controller.get_preferences(db, user.id)


@router.put("/me/preferences")
async def update_preferences(data: UserPreferenceRequest, db: AsyncSession = Depends(get_db),
                               user: User = Depends(get_current_user)):
    return await user_controller.update_preferences(db, user.id, data)


@router.post("/me/fcm-token")
async def register_fcm_token(data: RegisterFCMTokenRequest, db: AsyncSession = Depends(get_db),
                               user: User = Depends(get_current_user)):
    await user_service.update_fcm_token(db, user, data.fcm_token)
    return success_response(message="FCM token registered")
