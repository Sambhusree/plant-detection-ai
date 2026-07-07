"""
Cache middleware — caches GET responses in Redis.
"""

import hashlib
import json

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.config.redis import get_redis
from app.utils.logger import logger

# Paths to cache (GET only)
CACHEABLE_PATHS = [
    "/api/v1/plants",
]

CACHE_TTL = 300  # 5 minutes


class CacheMiddleware(BaseHTTPMiddleware):
    """Response caching middleware for GET requests."""

    async def dispatch(self, request: Request, call_next):
        # Only cache GET requests
        if request.method != "GET":
            return await call_next(request)

        # Check if path is cacheable
        if not any(request.url.path.startswith(p) for p in CACHEABLE_PATHS):
            return await call_next(request)

        try:
            redis = await get_redis()
            cache_key = self._build_cache_key(request)

            # Try to get from cache
            cached = await redis.get(cache_key)
            if cached:
                logger.debug(f"Cache hit: {cache_key}")
                data = json.loads(cached)
                return JSONResponse(content=data)

            # Execute request and cache response
            response = await call_next(request)

            # Only cache successful responses
            if response.status_code == 200:
                body = b""
                async for chunk in response.body_iterator:
                    body += chunk

                await redis.set(cache_key, body.decode(), ex=CACHE_TTL)
                logger.debug(f"Cache set: {cache_key}")

                return JSONResponse(
                    content=json.loads(body),
                    status_code=response.status_code,
                )

            return response

        except Exception as e:
            logger.error(f"Cache middleware error: {e}")
            return await call_next(request)

    def _build_cache_key(self, request: Request) -> str:
        """Build a unique cache key from request URL and query params."""
        url = str(request.url)
        key_hash = hashlib.md5(url.encode()).hexdigest()
        return f"cache:{key_hash}"
