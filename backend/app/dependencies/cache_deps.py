"""
Cache dependencies stub.
"""

from fastapi import Depends
from app.config.redis import get_redis, CacheService

async def get_cache_service(redis=Depends(get_redis)):
    return CacheService(redis)
