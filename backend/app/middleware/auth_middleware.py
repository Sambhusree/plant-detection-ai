"""
Auth middleware — verifies JWT in protected routes.
"""

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.utils.security import decode_token
from app.utils.response import error_response

# Public paths that don't require authentication
PUBLIC_PATHS = [
    "/",
    "/docs",
    "/redoc",
    "/openapi.json",
    "/health",
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/refresh",
    "/api/v1/plants",
]


class AuthMiddleware(BaseHTTPMiddleware):
    """JWT authentication middleware for protected routes."""

    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # Skip auth for public paths
        if any(path.startswith(p) for p in PUBLIC_PATHS) or request.method == "OPTIONS":
            return await call_next(request)

        # Extract token
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1]
            payload = decode_token(token)

            if payload and payload.get("type") == "access":
                request.state.user_id = payload.get("sub")
                request.state.user_email = payload.get("email")
                request.state.user_role = payload.get("role", "user")
                return await call_next(request)

        return JSONResponse(
            status_code=401,
            content=error_response(
                message="Authentication required",
                status_code=401,
            ),
        )
