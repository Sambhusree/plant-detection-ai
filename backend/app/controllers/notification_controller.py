"""Notification controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.internal.notification_service import notification_service
from app.utils.response import success_response


class NotificationController:
    async def get_notifications(self, db: AsyncSession, user_id: str,
                                 page: int = 1, page_size: int = 20):
        result = await notification_service.get_user_notifications(db, user_id, page, page_size)
        return success_response(data=result)

    async def mark_as_read(self, db: AsyncSession, notification_ids: list, user_id: str):
        await notification_service.mark_as_read(db, notification_ids, user_id)
        return success_response(message="Notifications marked as read")

notification_controller = NotificationController()
