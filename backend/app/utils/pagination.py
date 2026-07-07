"""
Pagination utilities.
"""

from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql import Select


class PaginationParams:
    """Pagination parameters."""

    def __init__(self, page: int = 1, page_size: int = 20):
        self.page = max(1, page)
        self.page_size = min(max(1, page_size), 100)
        self.offset = (self.page - 1) * self.page_size


async def paginate(
    session: AsyncSession,
    query: Select,
    page: int = 1,
    page_size: int = 20,
) -> tuple:
    """
    Paginate a SQLAlchemy query.
    Returns (items, total_count).
    """
    params = PaginationParams(page, page_size)

    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await session.execute(count_query)
    total = total_result.scalar() or 0

    # Get paginated results
    paginated_query = query.offset(params.offset).limit(params.page_size)
    result = await session.execute(paginated_query)
    items = result.scalars().all()

    return items, total
