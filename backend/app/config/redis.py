"""
Redis connection stub (Redis disabled for local run).
"""

from typing import Optional

# Mocking Redis for local execution without redis package
class MockRedis:
    async def close(self): pass
    async def get(self, *args, **kwargs): return None
    async def set(self, *args, **kwargs): pass
    async def delete(self, *args, **kwargs): pass
    async def exists(self, *args, **kwargs): return False
    async def incr(self, *args, **kwargs): return 1
    async def expire(self, *args, **kwargs): pass

redis_pool = None

async def get_redis():
    return MockRedis()

async def close_redis():
    pass

class CacheService:
    def __init__(self, redis):
        self.redis = redis
    async def get(self, key): return None
    async def set(self, key, value, expire=3600): pass
    async def delete(self, key): pass
    async def exists(self, key): return False
