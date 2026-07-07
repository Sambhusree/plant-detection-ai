"""Plant controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.internal.plant_service import plant_service
from app.utils.response import success_response


class PlantController:
    async def get_plants(self, db: AsyncSession, page: int, page_size: int,
                          category: str = None, search: str = None):
        result = await plant_service.get_plants(db, page, page_size, category, search)
        return success_response(data=result)

    async def get_plant_detail(self, db: AsyncSession, plant_id: str):
        result = await plant_service.get_plant_detail(db, plant_id)
        return success_response(data=result)

    async def search_plants(self, db: AsyncSession, query: str):
        result = await plant_service.search_plants(db, query)
        return success_response(data=result)

plant_controller = PlantController()
