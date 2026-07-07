"""
Notification service — manages user notifications.
"""

from sqlalchemy import select, func, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.notification import Notification
from app.services.external.firebase_service import firebase_service
from app.utils.logger import logger


class NotificationService:
    async def create_notification(self, db: AsyncSession, user_id: str, title: str,
                                   body: str, notification_type: str,
                                   reference_id: str = None, reference_type: str = None) -> Notification:
        notif = Notification(
            user_id=user_id, title=title, body=body,
            notification_type=notification_type,
            reference_id=reference_id, reference_type=reference_type,
        )
        db.add(notif)
        await db.flush()
        return notif

    async def get_user_notifications(self, db: AsyncSession, user_id: str,
                                      page: int = 1, page_size: int = 20) -> dict:
        offset = (page - 1) * page_size
        result = await db.execute(
            select(Notification).where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .offset(offset).limit(page_size)
        )
        notifications = result.scalars().all()

        count_result = await db.execute(
            select(func.count(Notification.id))
            .where(Notification.user_id == user_id, Notification.is_read == False)
        )
        unread_count = count_result.scalar() or 0

        total_result = await db.execute(
            select(func.count(Notification.id)).where(Notification.user_id == user_id)
        )
        total = total_result.scalar() or 0

        return {
            "notifications": [
                {"id": n.id, "title": n.title, "body": n.body,
                 "notification_type": n.notification_type,
                 "reference_id": n.reference_id, "is_read": n.is_read,
                 "created_at": n.created_at.isoformat()}
                for n in notifications
            ],
            "unread_count": unread_count, "total": total,
        }

    async def mark_as_read(self, db: AsyncSession, notification_ids: list, user_id: str):
        await db.execute(
            update(Notification)
            .where(Notification.id.in_(notification_ids), Notification.user_id == user_id)
            .values(is_read=True)
        )
        await db.flush()

    async def send_push_notification(self, db: AsyncSession, user_id: str,
                                      title: str, body: str, data: dict = None):
        from app.models.user import User
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if user and user.fcm_token:
            await firebase_service.send_notification(user.fcm_token, title, body, data)

notification_service = NotificationService()
