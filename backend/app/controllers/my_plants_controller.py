"""My Plants controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.internal.my_plants_service import my_plants_service
from app.utils.response import success_response


class MyPlantsController:
    async def save_plant(self, db: AsyncSession, user_id: str, data: dict):
        result = await my_plants_service.save_plant(db, user_id, data)
        return success_response(data=result, message="Plant saved", status_code=201)

    async def get_user_plants(self, db: AsyncSession, user_id: str):
        result = await my_plants_service.get_user_plants(db, user_id)
        return success_response(data=result)

    async def get_plant_detail(self, db: AsyncSession, plant_id: str, user_id: str):
        result = await my_plants_service.get_plant_detail(db, plant_id, user_id)
        return success_response(data=result)

    async def delete_plant(self, db: AsyncSession, plant_id: str, user_id: str):
        await my_plants_service.delete_plant(db, plant_id, user_id)
        return success_response(message="Plant removed")

my_plants_controller = MyPlantsController()
