"""
Firebase Admin SDK configuration for push notifications.
"""

import firebase_admin
from firebase_admin import credentials, messaging

from app.config.settings import get_settings
from app.utils.logger import logger


_firebase_app = None


def init_firebase():
    """Initialize Firebase Admin SDK."""
    global _firebase_app
    settings = get_settings()

    if not settings.FIREBASE_CREDENTIALS_PATH:
        logger.warning("Firebase credentials path not set. Push notifications disabled.")
        return

    try:
        cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
        _firebase_app = firebase_admin.initialize_app(cred)
        logger.info("Firebase Admin SDK initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize Firebase: {e}")


def get_firebase_app():
    """Get Firebase app instance."""
    return _firebase_app
