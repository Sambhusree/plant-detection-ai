"""Auth controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.auth_schema import RegisterRequest, LoginRequest
from app.services.internal.auth_service import auth_service
from app.utils.response import success_response
from app.models.user import User


class AuthController:
    async def register(self, db: AsyncSession, data: RegisterRequest):
        result = await auth_service.register(db, data)
        return success_response(data=result, message="Registration successful", status_code=201)

    async def login(self, db: AsyncSession, data: LoginRequest):
        result = await auth_service.login(db, data)
        return success_response(data=result, message="Login successful")

    async def refresh_token(self, db: AsyncSession, refresh_token: str):
        result = await auth_service.refresh_token(db, refresh_token)
        return success_response(data=result, message="Token refreshed")

    async def forgot_password(self, db: AsyncSession, email: str):
        result = await auth_service.forgot_password(db, email)
        return success_response(data=result)

    async def change_password(self, db: AsyncSession, user: User,
                               current_password: str, new_password: str):
        result = await auth_service.change_password(db, user, current_password, new_password)
        return success_response(data=result)

auth_controller = AuthController()
