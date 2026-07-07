"""Plants library API routes."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.controllers.plant_controller import plant_controller

router = APIRouter(prefix="/plants", tags=["Plant Library"])


@router.get("")
async def get_plants(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
                      category: str = Query(None), search: str = Query(None),
                      db: AsyncSession = Depends(get_db)):
    return await plant_controller.get_plants(db, page, page_size, category, search)


@router.get("/search")
async def search_plants(q: str = Query(..., min_length=2), db: AsyncSession = Depends(get_db)):
    return await plant_controller.search_plants(db, q)


@router.get("/{plant_id}")
async def get_plant_detail(plant_id: str, db: AsyncSession = Depends(get_db)):
    return await plant_controller.get_plant_detail(db, plant_id)
