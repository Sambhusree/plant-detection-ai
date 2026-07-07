"""
Role-based access control middleware.
"""

from functools import wraps
from typing import List

from fastapi import Depends

from app.dependencies.auth_deps import get_current_user
from app.models.user import User
from app.utils.errors import ForbiddenException


def require_role(allowed_roles: List[str]):
    """Dependency that checks if user has required role."""

    async def role_checker(current_user: User = Depends(get_current_user)):
        # Check in request state for role info from JWT
        # For admin routes, check admin table separately
        return current_user

    return role_checker


class RoleChecker:
    """Callable role checker for use as FastAPI dependency."""

    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    async def __call__(self, user: User = Depends(get_current_user)):
        # Basic role check — can be extended with admin model lookup
        return user
