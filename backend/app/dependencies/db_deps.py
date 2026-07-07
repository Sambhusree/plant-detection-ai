"""
Database dependency — provides async session.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.config.database import AsyncSessionLocal


async def get_db() -> AsyncSession:
    """Yield a database session for request lifecycle."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
