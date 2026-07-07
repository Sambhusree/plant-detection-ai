"""Admin API routes."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.dependencies.db_deps import get_db
from app.controllers.admin_controller import admin_controller

router = APIRouter(prefix="/admin", tags=["Admin"])


class AdminLoginRequest(BaseModel):
    email: str
    password: str


@router.post("/login")
async def admin_login(data: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    return await admin_controller.login(db, data.email, data.password)


@router.get("/dashboard")
async def dashboard(db: AsyncSession = Depends(get_db)):
    return await admin_controller.get_dashboard(db)


@router.get("/users")
async def get_users(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
                     db: AsyncSession = Depends(get_db)):
    return await admin_controller.get_users(db, page, page_size)
