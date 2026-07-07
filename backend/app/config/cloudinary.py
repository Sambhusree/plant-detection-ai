"""
Cloudinary configuration for image storage.
"""

import cloudinary

from app.config.settings import get_settings


def init_cloudinary():
    """Initialize Cloudinary SDK with credentials."""
    settings = get_settings()
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )
