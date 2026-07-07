"""
Auth service — handles user registration, login, password management.
"""

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.auth_schema import RegisterRequest, LoginRequest
from app.utils.errors import (
    BadRequestException,
    ConflictException,
    UnauthorizedException,
    NotFoundException,
)
from app.utils.security import (
    hash_password,
    verify_password,
    create_tokens,
    decode_token,
    create_access_token,
)
from app.constants.error_messages import (
    AUTH_EMAIL_EXISTS,
    AUTH_USERNAME_EXISTS,
    AUTH_INVALID_CREDENTIALS,
    AUTH_USER_NOT_FOUND,
    AUTH_USER_INACTIVE,
    AUTH_REFRESH_TOKEN_INVALID,
)
from app.utils.logger import logger


class AuthService:
    """Authentication service."""

    async def register(self, db: AsyncSession, data: RegisterRequest) -> dict:
        """Register a new user."""
        # Check if email exists
        result = await db.execute(select(User).where(User.email == data.email))
        if result.scalar_one_or_none():
            raise ConflictException(AUTH_EMAIL_EXISTS)

        # Check if username exists
        result = await db.execute(select(User).where(User.username == data.username))
        if result.scalar_one_or_none():
            raise ConflictException(AUTH_USERNAME_EXISTS)

        # Create user
        user = User(
            email=data.email,
            username=data.username,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            phone=data.phone,
        )
        db.add(user)
        await db.flush()

        # Create default preferences
        preferences = UserPreference(user_id=user.id)
        db.add(preferences)
        await db.flush()

        # Generate tokens
        tokens = create_tokens(user.id, user.email)

        logger.info(f"User registered: {user.email}")

        return {
            "user": {
                "id": user.id,
                "email": user.email,
                "username": user.username,
                "full_name": user.full_name,
            },
            "tokens": tokens,
        }

    async def login(self, db: AsyncSession, data: LoginRequest) -> dict:
        """Authenticate user and return tokens."""
        result = await db.execute(select(User).where(User.email == data.email))
        user = result.scalar_one_or_none()

        if not user:
            raise UnauthorizedException(AUTH_INVALID_CREDENTIALS)

        if not verify_password(data.password, user.hashed_password):
            raise UnauthorizedException(AUTH_INVALID_CREDENTIALS)

        if not user.is_active:
            raise UnauthorizedException(AUTH_USER_INACTIVE)

        tokens = create_tokens(user.id, user.email)

        logger.info(f"User logged in: {user.email}")

        return {
            "user": {
                "id": user.id,
                "email": user.email,
                "username": user.username,
                "full_name": user.full_name,
            },
            "tokens": tokens,
        }

    async def refresh_token(self, db: AsyncSession, refresh_token: str) -> dict:
        """Refresh access token using refresh token."""
        payload = decode_token(refresh_token)

        if not payload or payload.get("type") != "refresh":
            raise UnauthorizedException(AUTH_REFRESH_TOKEN_INVALID)

        user_id = payload.get("sub")
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            raise UnauthorizedException(AUTH_USER_NOT_FOUND)

        tokens = create_tokens(user.id, user.email)
        return {"tokens": tokens}

    async def forgot_password(self, db: AsyncSession, email: str) -> dict:
        """Initiate password reset — in production, send email with reset link."""
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

        # Always return success to prevent email enumeration
        if user:
            # TODO: Send password reset email
            logger.info(f"Password reset requested for: {email}")

        return {"message": "If an account exists with this email, a reset link has been sent."}

    async def change_password(
        self, db: AsyncSession, user: User, current_password: str, new_password: str
    ) -> dict:
        """Change user password."""
        if not verify_password(current_password, user.hashed_password):
            raise BadRequestException("Current password is incorrect")

        user.hashed_password = hash_password(new_password)
        await db.flush()

        logger.info(f"Password changed for user: {user.email}")
        return {"message": "Password changed successfully"}


# Singleton
auth_service = AuthService()
