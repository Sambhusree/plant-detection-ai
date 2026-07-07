"""
Firebase Cloud Messaging service — push notifications.
"""

from typing import List, Optional

from app.config.firebase import get_firebase_app
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger


class FirebaseService:
    """Service for Firebase Cloud Messaging."""

    async def send_notification(
        self,
        token: str,
        title: str,
        body: str,
        data: Optional[dict] = None,
    ) -> bool:
        """Send push notification to a single device."""
        if not get_firebase_app():
            logger.warning("Firebase not initialized. Skipping notification.")
            return False

        try:
            from firebase_admin import messaging
            import asyncio

            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body,
                ),
                data=data or {},
                token=token,
            )

            result = await asyncio.get_event_loop().run_in_executor(
                None,
                lambda: messaging.send(message),
            )

            logger.info(f"Push notification sent: {result}")
            return True

        except Exception as e:
            logger.error(f"Firebase notification error: {e}")
            return False

    async def send_batch_notifications(
        self,
        tokens: List[str],
        title: str,
        body: str,
        data: Optional[dict] = None,
    ) -> dict:
        """Send push notification to multiple devices."""
        if not get_firebase_app():
            logger.warning("Firebase not initialized. Skipping batch notifications.")
            return {"success_count": 0, "failure_count": len(tokens)}

        try:
            from firebase_admin import messaging
            import asyncio

            message = messaging.MulticastMessage(
                notification=messaging.Notification(
                    title=title,
                    body=body,
                ),
                data=data or {},
                tokens=tokens,
            )

            response = await asyncio.get_event_loop().run_in_executor(
                None,
                lambda: messaging.send_each_for_multicast(message),
            )

            logger.info(
                f"Batch notifications: {response.success_count} sent, "
                f"{response.failure_count} failed"
            )

            return {
                "success_count": response.success_count,
                "failure_count": response.failure_count,
            }

        except Exception as e:
            logger.error(f"Firebase batch notification error: {e}")
            return {"success_count": 0, "failure_count": len(tokens)}


# Singleton instance
firebase_service = FirebaseService()
