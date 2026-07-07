"""Celery app configuration."""
from celery import Celery
from celery.schedules import crontab

from app.config.settings import get_settings

settings = get_settings()

celery_app = Celery(
    "plant_detection",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
)

# Auto-discover tasks
celery_app.autodiscover_tasks(["app.tasks"])

# Periodic tasks
celery_app.conf.beat_schedule = {
    "check-scan-followups": {
        "task": "app.tasks.scan_followup_task.check_scan_followups",
        "schedule": crontab(hour=9, minute=0),  # Daily at 9 AM UTC
    },
}
