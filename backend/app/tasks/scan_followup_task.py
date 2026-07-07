"""Scan followup task — sends re-scan reminders after treatment."""
import asyncio
from datetime import datetime, timedelta

from app.tasks.celery_app import celery_app
from app.utils.logger import logger


@celery_app.task(name="app.tasks.scan_followup_task.check_scan_followups")
def check_scan_followups():
    """Check for scans needing followup reminders (2-3 weeks after scan)."""
    asyncio.run(_check_followups())


async def _check_followups():
    from app.config.database import AsyncSessionLocal
    from app.models.scan import Scan
    from app.models.notification import Notification
    from app.services.external.firebase_service import firebase_service
    from sqlalchemy import select, and_

    async with AsyncSessionLocal() as db:
        try:
            cutoff_date = datetime.utcnow() - timedelta(weeks=2)
            result = await db.execute(
                select(Scan).where(
                    and_(Scan.status == "completed", Scan.created_at <= cutoff_date)
                ).limit(100)
            )
            scans = result.scalars().all()

            for scan in scans:
                # Check if notification already sent
                existing = await db.execute(
                    select(Notification).where(
                        Notification.reference_id == scan.id,
                        Notification.notification_type == "scan_reminder"
                    )
                )
                if existing.scalar_one_or_none():
                    continue

                # Create notification
                notif = Notification(
                    user_id=scan.user_id,
                    title="Time for a Re-scan! 🌿",
                    body="It's been 2 weeks since your last scan. Check your plant's recovery!",
                    notification_type="scan_reminder",
                    reference_id=scan.id, reference_type="scan",
                )
                db.add(notif)

            await db.commit()
            logger.info(f"Processed {len(scans)} scan followups")

        except Exception as e:
            logger.error(f"Scan followup task failed: {e}")
            await db.rollback()
