"""
Image processing utilities — compression and validation.
"""

import base64
import io
from typing import Optional, Tuple

from PIL import Image

from app.config.settings import get_settings
from app.utils.errors import ImageProcessingException
from app.utils.logger import logger

settings = get_settings()


def validate_image(image_data: bytes) -> bool:
    """Validate that the data is a valid image."""
    try:
        img = Image.open(io.BytesIO(image_data))
        img.verify()
        return True
    except Exception:
        return False


def compress_image(
    image_data: bytes,
    max_size_mb: Optional[int] = None,
    quality: Optional[int] = None,
    max_dimension: int = 2048,
) -> bytes:
    """
    Compress an image to reduce size.
    - Resizes if larger than max_dimension
    - Compresses with specified quality
    """
    max_size = (max_size_mb or settings.MAX_IMAGE_SIZE_MB) * 1024 * 1024
    compress_quality = quality or settings.IMAGE_COMPRESSION_QUALITY

    try:
        img = Image.open(io.BytesIO(image_data))

        # Convert RGBA to RGB for JPEG
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")

        # Resize if too large
        if max(img.size) > max_dimension:
            img.thumbnail((max_dimension, max_dimension), Image.Resampling.LANCZOS)

        # Compress
        output = io.BytesIO()
        img.save(output, format="JPEG", quality=compress_quality, optimize=True)
        compressed = output.getvalue()

        # If still too large, reduce quality iteratively
        while len(compressed) > max_size and compress_quality > 20:
            compress_quality -= 10
            output = io.BytesIO()
            img.save(output, format="JPEG", quality=compress_quality, optimize=True)
            compressed = output.getvalue()

        logger.info(
            f"Image compressed: {len(image_data)} -> {len(compressed)} bytes "
            f"(quality={compress_quality})"
        )

        return compressed

    except Exception as e:
        logger.error(f"Image compression failed: {e}")
        raise ImageProcessingException(f"Failed to compress image: {str(e)}")


def base64_to_bytes(base64_string: str) -> bytes:
    """Convert a base64 string to bytes."""
    try:
        # Remove data URL prefix if present
        if "," in base64_string:
            base64_string = base64_string.split(",", 1)[1]
        return base64.b64decode(base64_string)
    except Exception as e:
        raise ImageProcessingException(f"Invalid base64 image data: {str(e)}")


def bytes_to_base64(image_bytes: bytes) -> str:
    """Convert bytes to a base64 string."""
    return base64.b64encode(image_bytes).decode("utf-8")


def get_image_dimensions(image_data: bytes) -> Tuple[int, int]:
    """Get image width and height."""
    try:
        img = Image.open(io.BytesIO(image_data))
        return img.size
    except Exception:
        return (0, 0)
