"""
My Plants service — user's saved plants management.
"""

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.user_plant import UserPlant
from app.models.scan import Scan
from app.utils.errors import NotFoundException, ConflictException
from app.utils.logger import logger


class MyPlantsService:
    async def save_plant(self, db: AsyncSession, user_id: str, data: dict) -> dict:
        plant = UserPlant(
            user_id=user_id, plant_id=data.get("plant_id"),
            plant_name=data["plant_name"], nickname=data.get("nickname"),
            location=data.get("location"), image_url=data.get("image_url"),
            notes=data.get("notes"),
        )
        db.add(plant)
        await db.flush()
        logger.info(f"Plant saved: {plant.plant_name} for user {user_id}")
        return {"id": plant.id, "plant_name": plant.plant_name,
                "nickname": plant.nickname, "location": plant.location,
                "image_url": plant.image_url, "health_status": plant.health_status,
                "created_at": plant.created_at.isoformat()}

    async def get_user_plants(self, db: AsyncSession, user_id: str) -> list:
        result = await db.execute(
            select(UserPlant).where(UserPlant.user_id == user_id)
            .order_by(UserPlant.created_at.desc())
        )
        plants = result.scalars().all()

        plant_list = []
        for p in plants:
            count_result = await db.execute(
                select(func.count(Scan.id)).where(Scan.user_plant_id == p.id)
            )
            scan_count = count_result.scalar() or 0
            plant_list.append({
                "id": p.id, "plant_name": p.plant_name, "nickname": p.nickname,
                "location": p.location, "image_url": p.image_url,
                "health_status": p.health_status, "notes": p.notes,
                "scan_count": scan_count, "created_at": p.created_at.isoformat(),
            })
        return plant_list

    async def get_plant_detail(self, db: AsyncSession, plant_id: str, user_id: str) -> dict:
        result = await db.execute(
            select(UserPlant).where(UserPlant.id == plant_id, UserPlant.user_id == user_id)
            .options(selectinload(UserPlant.scans).selectinload(Scan.result))
        )
        plant = result.scalar_one_or_none()
        if not plant:
            raise NotFoundException("Plant not found in your collection")

        scans_data = []
        for s in plant.scans:
            scans_data.append({
                "id": s.id, "image_url": s.image_url, "status": s.status,
                "created_at": s.created_at.isoformat(),
                # Include nested result so JS can access s.result?.identified_plant_name etc.
                "result": {
                    "identified_plant_name": s.result.identified_plant_name,
                    "identified_scientific_name": s.result.identified_scientific_name,
                    "is_healthy": s.result.is_healthy,
                    "disease_name": s.result.disease_name,
                    "disease_severity": s.result.disease_severity,
                } if s.result else None,
            })

        return {
            "id": plant.id, "plant_name": plant.plant_name, "nickname": plant.nickname,
            "location": plant.location, "image_url": plant.image_url,
            "health_status": plant.health_status, "notes": plant.notes,
            "scan_count": len(scans_data),
            "created_at": plant.created_at.isoformat(), "scans": scans_data,
        }

    async def delete_plant(self, db: AsyncSession, plant_id: str, user_id: str) -> bool:
        result = await db.execute(
            select(UserPlant).where(UserPlant.id == plant_id, UserPlant.user_id == user_id)
        )
        plant = result.scalar_one_or_none()
        if not plant:
            raise NotFoundException("Plant not found")
        await db.delete(plant)
        await db.flush()
        return True

my_plants_service = MyPlantsService()
