"""
Notification schemas.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class NotificationResponse(BaseModel):
    """Single notification."""
    id: str
    title: str
    body: str
    notification_type: str
    reference_id: Optional[str] = None
    reference_type: Optional[str] = None
    is_read: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    """Notification list."""
    notifications: List[NotificationResponse]
    unread_count: int
    total: int


class MarkReadRequest(BaseModel):
    """Mark notifications as read."""
    notification_ids: List[str]


class RegisterFCMTokenRequest(BaseModel):
    """Register FCM token."""
    fcm_token: str
