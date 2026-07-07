"""Notification task — batched push notification delivery."""
import asyncio

from app.tasks.celery_app import celery_app
from app.utils.logger import logger


@celery_app.task(name="app.tasks.notification_task.send_push_notification")
def send_push_notification(user_id: str, title: str, body: str, data: dict = None):
    """Send a single push notification."""
    asyncio.run(_send_notification(user_id, title, body, data))


async def _send_notification(user_id: str, title: str, body: str, data: dict = None):
    from app.config.database import AsyncSessionLocal
    from app.models.user import User
    from app.services.external.firebase_service import firebase_service
    from sqlalchemy import select

    async with AsyncSessionLocal() as db:
        try:
            result = await db.execute(select(User).where(User.id == user_id))
            user = result.scalar_one_or_none()

            if user and user.fcm_token:
                await firebase_service.send_notification(user.fcm_token, title, body, data)
                logger.info(f"Push notification sent to user {user_id}")
            else:
                logger.warning(f"No FCM token for user {user_id}")

        except Exception as e:
            logger.error(f"Push notification failed for user {user_id}: {e}")


@celery_app.task(name="app.tasks.notification_task.send_batch_notifications")
def send_batch_notifications(user_ids: list, title: str, body: str, data: dict = None):
    """Send notifications to multiple users."""
    asyncio.run(_send_batch(user_ids, title, body, data))


async def _send_batch(user_ids: list, title: str, body: str, data: dict = None):
    from app.config.database import AsyncSessionLocal
    from app.models.user import User
    from app.services.external.firebase_service import firebase_service
    from sqlalchemy import select

    async with AsyncSessionLocal() as db:
        try:
            result = await db.execute(select(User).where(User.id.in_(user_ids)))
            users = result.scalars().all()
            tokens = [u.fcm_token for u in users if u.fcm_token]

            if tokens:
                await firebase_service.send_batch_notifications(tokens, title, body, data)

        except Exception as e:
            logger.error(f"Batch notification failed: {e}")
