"""My Plants API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.db_deps import get_db
from app.dependencies.auth_deps import get_current_user
from app.schemas.plant_schema import SavePlantRequest
from app.controllers.my_plants_controller import my_plants_controller
from app.models.user import User

router = APIRouter(prefix="/my-plants", tags=["My Plants"])


@router.post("")
async def save_plant(data: SavePlantRequest, db: AsyncSession = Depends(get_db),
                      user: User = Depends(get_current_user)):
    return await my_plants_controller.save_plant(db, user.id, data.model_dump())


@router.get("")
async def get_user_plants(db: AsyncSession = Depends(get_db),
                           user: User = Depends(get_current_user)):
    return await my_plants_controller.get_user_plants(db, user.id)


@router.get("/{plant_id}")
async def get_plant_detail(plant_id: str, db: AsyncSession = Depends(get_db),
                            user: User = Depends(get_current_user)):
    return await my_plants_controller.get_plant_detail(db, plant_id, user.id)


@router.delete("/{plant_id}")
async def delete_plant(plant_id: str, db: AsyncSession = Depends(get_db),
                        user: User = Depends(get_current_user)):
    return await my_plants_controller.delete_plant(db, plant_id, user.id)
