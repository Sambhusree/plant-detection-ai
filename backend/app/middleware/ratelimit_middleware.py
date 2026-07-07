"""
Rate limiting middleware using Redis.
"""

import time

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.config.redis import get_redis
from app.utils.logger import logger
from app.utils.response import error_response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Rate limiting middleware.
    Limits requests per IP or per user.
    """

    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute

    async def dispatch(self, request: Request, call_next):
        # Skip rate limiting for health checks
        if request.url.path in ["/health", "/docs", "/redoc", "/openapi.json"]:
            return await call_next(request)

        try:
            redis = await get_redis()

            # Use user ID if authenticated, otherwise use IP
            client_id = getattr(request.state, "user_id", None) or request.client.host
            key = f"ratelimit:{client_id}:{int(time.time() // 60)}"

            current = await redis.incr(key)
            if current == 1:
                await redis.expire(key, 60)

            if current > self.requests_per_minute:
                logger.warning(f"Rate limit exceeded for {client_id}")
                return JSONResponse(
                    status_code=429,
                    content=error_response(
                        message="Rate limit exceeded. Please try again later.",
                        status_code=429,
                    ),
                )

        except Exception as e:
            # If Redis is down, allow the request through
            logger.error(f"Rate limit check failed: {e}")

        return await call_next(request)
