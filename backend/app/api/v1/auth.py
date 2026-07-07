"""Auth API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.schemas.auth_schema import (RegisterRequest, LoginRequest, RefreshTokenRequest,
                                      ForgotPasswordRequest, ChangePasswordRequest)
from app.controllers.auth_controller import auth_controller
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    return await auth_controller.register(db, data)


@router.post("/login")
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    return await auth_controller.login(db, data)


@router.post("/refresh")
async def refresh_token(data: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    return await auth_controller.refresh_token(db, data.refresh_token)


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    return await auth_controller.forgot_password(db, data.email)


@router.post("/change-password")
async def change_password(data: ChangePasswordRequest, db: AsyncSession = Depends(get_db),
                           user: User = Depends(get_current_user)):
    return await auth_controller.change_password(db, user, data.current_password, data.new_password)
