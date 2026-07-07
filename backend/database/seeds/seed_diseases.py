"""Seed known plant diseases."""
import asyncio
from app.config.database import AsyncSessionLocal
from app.models.plant import Plant
from app.models.plant_disease import PlantDisease
from sqlalchemy import select

DISEASES = {
    "Rose": [
        {"disease_name": "Black Spot", "category": "fungal", "symptoms": "Dark circular spots on leaves", "causes": "Fungus Diplocarpon rosae, spread by water splash", "severity_range": "moderate", "is_contagious": True},
        {"disease_name": "Powdery Mildew", "category": "fungal", "symptoms": "White powdery coating on leaves", "causes": "Fungal spores in warm, humid conditions", "severity_range": "mild", "is_contagious": True},
    ],
    "Tomato": [
        {"disease_name": "Early Blight", "category": "fungal", "symptoms": "Dark concentric rings on lower leaves", "causes": "Alternaria solani fungus", "severity_range": "moderate", "is_contagious": True},
        {"disease_name": "Late Blight", "category": "fungal", "symptoms": "Water-soaked spots, white mold", "causes": "Phytophthora infestans", "severity_range": "severe", "is_contagious": True},
        {"disease_name": "Blossom End Rot", "category": "nutrient_deficiency", "symptoms": "Dark sunken spots on fruit bottom", "causes": "Calcium deficiency, irregular watering", "severity_range": "moderate", "is_contagious": False},
    ],
    "Monstera": [
        {"disease_name": "Root Rot", "category": "fungal", "symptoms": "Yellow leaves, mushy roots", "causes": "Overwatering, poor drainage", "severity_range": "severe", "is_contagious": False},
        {"disease_name": "Leaf Spot", "category": "bacterial", "symptoms": "Brown spots with yellow halos", "causes": "Bacterial infection from overwatering", "severity_range": "mild", "is_contagious": True},
    ],
    "Snake Plant": [
        {"disease_name": "Root Rot", "category": "fungal", "symptoms": "Soft, mushy base, yellowing leaves", "causes": "Overwatering", "severity_range": "severe", "is_contagious": False},
    ],
}


async def seed_diseases():
    async with AsyncSessionLocal() as db:
        count = 0
        for plant_name, diseases in DISEASES.items():
            result = await db.execute(select(Plant).where(Plant.common_name == plant_name))
            plant = result.scalar_one_or_none()
            if not plant:
                continue
            for d in diseases:
                disease = PlantDisease(plant_id=plant.id, **d)
                db.add(disease)
                count += 1
        await db.commit()
        print(f"Seeded {count} diseases")


if __name__ == "__main__":
    asyncio.run(seed_diseases())
