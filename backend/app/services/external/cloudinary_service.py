"""
Cloudinary service — image upload and management.
"""

import cloudinary.uploader
import cloudinary.api

from app.config.cloudinary import init_cloudinary
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger


class CloudinaryService:
    """Service for Cloudinary image operations."""

    def __init__(self):
        init_cloudinary()

    async def upload_image(
        self,
        image_bytes: bytes,
        folder: str = "plant-scans",
        public_id: str = None,
    ) -> dict:
        """
        Upload an image to Cloudinary.
        Returns URL and public_id.
        """
        try:
            import asyncio

            result = await asyncio.get_event_loop().run_in_executor(
                None,
                lambda: cloudinary.uploader.upload(
                    image_bytes,
                    folder=folder,
                    public_id=public_id,
                    resource_type="image",
                    transformation=[
                        {"quality": "auto", "fetch_format": "auto"},
                    ],
                ),
            )

            logger.info(f"Image uploaded to Cloudinary: {result.get('public_id')}")

            return {
                "url": result.get("secure_url"),
                "public_id": result.get("public_id"),
                "width": result.get("width"),
                "height": result.get("height"),
                "format": result.get("format"),
                "bytes": result.get("bytes"),
            }

        except Exception as e:
            logger.error(f"Cloudinary upload error: {e}")
            raise ExternalServiceException("Cloudinary", f"Upload failed: {str(e)}")

    async def delete_image(self, public_id: str) -> bool:
        """Delete an image from Cloudinary."""
        try:
            import asyncio

            result = await asyncio.get_event_loop().run_in_executor(
                None,
                lambda: cloudinary.uploader.destroy(public_id),
            )

            return result.get("result") == "ok"

        except Exception as e:
            logger.error(f"Cloudinary delete error: {e}")
            return False


# Singleton instance
cloudinary_service = CloudinaryService()
