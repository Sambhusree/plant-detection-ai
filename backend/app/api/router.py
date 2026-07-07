"""Master API router — registers all v1 routes."""
from fastapi import APIRouter

from app.api.v1 import auth, users, scan, treatment, plants, my_plants, notifications, admin

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(scan.router)
api_router.include_router(treatment.router)
api_router.include_router(plants.router)
api_router.include_router(my_plants.router)
api_router.include_router(notifications.router)
api_router.include_router(admin.router)
