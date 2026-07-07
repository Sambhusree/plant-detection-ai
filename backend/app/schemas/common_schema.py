"""
Common schemas — pagination, standard response wrappers.
"""

from typing import Any, Generic, List, Optional, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginationParams(BaseModel):
    """Pagination query parameters."""
    page: int = Field(default=1, ge=1, description="Page number")
    page_size: int = Field(default=20, ge=1, le=100, description="Items per page")


class PaginationMeta(BaseModel):
    """Pagination metadata."""
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool


class ApiResponse(BaseModel):
    """Standard API response wrapper."""
    success: bool = True
    message: str = "Success"
    data: Optional[Any] = None
    status_code: int = 200


class PaginatedResponse(BaseModel):
    """Paginated API response."""
    success: bool = True
    message: str = "Success"
    data: Optional[List[Any]] = None
    meta: Optional[PaginationMeta] = None


class ErrorResponse(BaseModel):
    """Error API response."""
    success: bool = False
    message: str
    data: Optional[Any] = None
    status_code: int = 400
    errors: Optional[List[str]] = None


class HealthCheckResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    version: str
    environment: str
