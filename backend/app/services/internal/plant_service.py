"""
Plant service — plant library management.
"""

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.plant import Plant
from app.models.plant_disease import PlantDisease
from app.utils.errors import NotFoundException
from app.utils.pagination import paginate
from app.utils.logger import logger


class PlantService:
    async def get_plants(self, db: AsyncSession, page: int = 1, page_size: int = 20,
                         category: str = None, search: str = None) -> dict:
        query = select(Plant)
        if category:
            query = query.where(Plant.category == category)
        if search:
            query = query.where(Plant.common_name.ilike(f"%{search}%"))
        query = query.order_by(Plant.common_name)

        items, total = await paginate(db, query, page, page_size)
        return {
            "plants": [
                {"id": p.id, "common_name": p.common_name,
                 "scientific_name": p.scientific_name, "family": p.family,
                 "category": p.category, "care_level": p.care_level,
                 "image_url": p.image_url, "is_toxic_to_pets": p.is_toxic_to_pets}
                for p in items
            ],
            "total": total, "page": page, "page_size": page_size,
        }

    async def get_plant_detail(self, db: AsyncSession, plant_id: str) -> dict:
        result = await db.execute(
            select(Plant).where(Plant.id == plant_id)
            .options(selectinload(Plant.diseases))
        )
        plant = result.scalar_one_or_none()
        if not plant:
            raise NotFoundException("Plant not found")

        return {
            "id": plant.id, "common_name": plant.common_name,
            "scientific_name": plant.scientific_name, "family": plant.family,
            "genus": plant.genus, "category": plant.category,
            "description": plant.description, "care_level": plant.care_level,
            "watering_frequency": plant.watering_frequency,
            "sunlight_requirement": plant.sunlight_requirement,
            "image_url": plant.image_url, "is_toxic_to_pets": plant.is_toxic_to_pets,
            "is_toxic_to_humans": plant.is_toxic_to_humans,
            "native_region": plant.native_region, "growth_rate": plant.growth_rate,
            "max_height_cm": plant.max_height_cm,
            "diseases": [
                {"id": d.id, "disease_name": d.disease_name,
                 "category": d.category, "symptoms": d.symptoms,
                 "severity_range": d.severity_range}
                for d in plant.diseases
            ],
        }

    async def search_plants(self, db: AsyncSession, query: str) -> list:
        result = await db.execute(
            select(Plant)
            .where(Plant.common_name.ilike(f"%{query}%") | Plant.scientific_name.ilike(f"%{query}%"))
            .limit(20)
        )
        plants = result.scalars().all()
        return [{"id": p.id, "common_name": p.common_name,
                 "scientific_name": p.scientific_name, "image_url": p.image_url}
                for p in plants]

plant_service = PlantService()
