"""Admin controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.internal.admin_service import admin_service
from app.utils.response import success_response


class AdminController:
    async def login(self, db: AsyncSession, email: str, password: str):
        result = await admin_service.admin_login(db, email, password)
        return success_response(data=result)

    async def get_dashboard(self, db: AsyncSession):
        result = await admin_service.get_dashboard_stats(db)
        return success_response(data=result)

    async def get_users(self, db: AsyncSession, page: int = 1, page_size: int = 20):
        result = await admin_service.get_all_users(db, page, page_size)
        return success_response(data=result)

admin_controller = AdminController()
