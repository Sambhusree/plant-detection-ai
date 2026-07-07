"""
Auth dependency — extracts and validates JWT token, returns current user.
"""

from fastapi import Depends, Header
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.models.user import User
from app.utils.errors import UnauthorizedException, ForbiddenException
from app.utils.security import decode_token
from app.constants.error_messages import AUTH_INVALID_TOKEN, AUTH_USER_NOT_FOUND, AUTH_USER_INACTIVE


async def get_current_user(
    authorization: str = Header(..., description="Bearer <token>"),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Extract and validate JWT token, return current user."""
    if not authorization.startswith("Bearer "):
        raise UnauthorizedException(AUTH_INVALID_TOKEN)

    token = authorization.split(" ", 1)[1]
    payload = decode_token(token)

    if not payload:
        raise UnauthorizedException(AUTH_INVALID_TOKEN)

    if payload.get("type") != "access":
        raise UnauthorizedException(AUTH_INVALID_TOKEN)

    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException(AUTH_INVALID_TOKEN)

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise UnauthorizedException(AUTH_USER_NOT_FOUND)

    if not user.is_active:
        raise ForbiddenException(AUTH_USER_INACTIVE)

    return user


async def get_optional_user(
    authorization: str = Header(None),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    """Optionally extract user from token (for public endpoints)."""
    if not authorization or not authorization.startswith("Bearer "):
        return None

    try:
        return await get_current_user(authorization, db)
    except Exception:
        return None
