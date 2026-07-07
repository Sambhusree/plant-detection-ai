"""
Standard API response format.
"""

from typing import Any, Optional


def success_response(
    data: Any = None,
    message: str = "Success",
    status_code: int = 200,
    meta: Optional[dict] = None,
) -> dict:
    """Create a standardized success response."""
    response = {
        "success": True,
        "message": message,
        "data": data,
        "status_code": status_code,
    }
    if meta:
        response["meta"] = meta
    return response


def error_response(
    message: str = "An error occurred",
    status_code: int = 400,
    errors: Optional[list] = None,
) -> dict:
    """Create a standardized error response."""
    response = {
        "success": False,
        "message": message,
        "data": None,
        "status_code": status_code,
    }
    if errors:
        response["errors"] = errors
    return response


def paginated_response(
    data: list,
    total: int,
    page: int,
    page_size: int,
    message: str = "Success",
) -> dict:
    """Create a paginated response."""
    total_pages = (total + page_size - 1) // page_size
    return {
        "success": True,
        "message": message,
        "data": data,
        "meta": {
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_prev": page > 1,
        },
    }
