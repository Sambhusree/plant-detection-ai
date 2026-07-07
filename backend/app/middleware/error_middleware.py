"""
Error handling middleware — catches all exceptions and returns standardized responses.
"""

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.utils.errors import AppException
from app.utils.logger import logger
from app.utils.response import error_response


class ErrorHandlerMiddleware(BaseHTTPMiddleware):
    """Global error handler middleware."""

    async def dispatch(self, request: Request, call_next):
        try:
            response = await call_next(request)
            return response
        except AppException as e:
            logger.warning(
                f"AppException: {e.message} | "
                f"Status: {e.status_code} | "
                f"Path: {request.url.path}"
            )
            return JSONResponse(
                status_code=e.status_code,
                content=error_response(
                    message=e.message,
                    status_code=e.status_code,
                    errors=e.errors,
                ),
            )
        except Exception as e:
            logger.error(
                f"Unhandled exception: {str(e)} | "
                f"Path: {request.url.path}",
                exc_info=True,
            )
            return JSONResponse(
                status_code=500,
                content=error_response(
                    message="An internal error occurred",
                    status_code=500,
                ),
            )
