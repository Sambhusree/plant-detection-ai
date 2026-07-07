"""
Admin service — admin dashboard and management.
"""

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.scan import Scan
from app.models.admin import Admin
from app.utils.errors import NotFoundException, UnauthorizedException
from app.utils.security import verify_password, create_tokens
from app.utils.logger import logger


class AdminService:
    async def admin_login(self, db: AsyncSession, email: str, password: str) -> dict:
        result = await db.execute(select(Admin).where(Admin.email == email))
        admin = result.scalar_one_or_none()
        if not admin or not verify_password(password, admin.hashed_password):
            raise UnauthorizedException("Invalid admin credentials")
        tokens = create_tokens(admin.id, admin.email, role="admin")
        # Return access_token at top level so frontend can do res?.data?.access_token
        return {
            "access_token": tokens["access_token"],
            "token_type": "bearer",
            "admin": {"id": admin.id, "email": admin.email, "role": admin.role},
        }

    async def get_dashboard_stats(self, db: AsyncSession) -> dict:
        users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
        scans_count = (await db.execute(select(func.count(Scan.id)))).scalar() or 0
        return {"total_users": users_count, "total_scans": scans_count}

    async def get_all_users(self, db: AsyncSession, page: int = 1, page_size: int = 20) -> dict:
        offset = (page - 1) * page_size
        result = await db.execute(
            select(User).order_by(User.created_at.desc()).offset(offset).limit(page_size)
        )
        users = result.scalars().all()
        total = (await db.execute(select(func.count(User.id)))).scalar() or 0
        return {
            "users": [
                {
                    "id": u.id,
                    "email": u.email,
                    "username": u.username,
                    "full_name": getattr(u, "full_name", None),
                    "is_active": u.is_active,
                    "is_verified": getattr(u, "is_verified", False),
                    "city": getattr(u, "city", None),
                    "country": getattr(u, "country", None),
                    "created_at": u.created_at.isoformat(),
                }
                for u in users
            ],
            "total": total, "page": page, "page_size": page_size,
        }

admin_service = AdminService()

