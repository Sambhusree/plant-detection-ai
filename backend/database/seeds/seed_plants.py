"""Seed plant master data."""
import asyncio
from app.config.database import AsyncSessionLocal
from app.models.plant import Plant


PLANTS = [
    {"common_name": "Rose", "scientific_name": "Rosa", "family": "Rosaceae", "genus": "Rosa", "category": "flowering", "care_level": "moderate", "watering_frequency": "Every 2-3 days", "sunlight_requirement": "full_sun", "is_toxic_to_pets": False, "native_region": "Asia", "growth_rate": "moderate"},
    {"common_name": "Tomato", "scientific_name": "Solanum lycopersicum", "family": "Solanaceae", "genus": "Solanum", "category": "vegetable", "care_level": "moderate", "watering_frequency": "Daily", "sunlight_requirement": "full_sun", "is_toxic_to_pets": True, "native_region": "South America", "growth_rate": "fast"},
    {"common_name": "Basil", "scientific_name": "Ocimum basilicum", "family": "Lamiaceae", "genus": "Ocimum", "category": "herb", "care_level": "easy", "watering_frequency": "Every 2 days", "sunlight_requirement": "full_sun", "is_toxic_to_pets": False, "native_region": "Asia", "growth_rate": "fast"},
    {"common_name": "Snake Plant", "scientific_name": "Dracaena trifasciata", "family": "Asparagaceae", "genus": "Dracaena", "category": "succulent", "care_level": "easy", "watering_frequency": "Every 2-3 weeks", "sunlight_requirement": "partial_shade", "is_toxic_to_pets": True, "native_region": "West Africa", "growth_rate": "slow"},
    {"common_name": "Monstera", "scientific_name": "Monstera deliciosa", "family": "Araceae", "genus": "Monstera", "category": "flowering", "care_level": "easy", "watering_frequency": "Weekly", "sunlight_requirement": "partial_sun", "is_toxic_to_pets": True, "native_region": "Central America", "growth_rate": "moderate"},
    {"common_name": "Aloe Vera", "scientific_name": "Aloe barbadensis miller", "family": "Asphodelaceae", "genus": "Aloe", "category": "succulent", "care_level": "easy", "watering_frequency": "Every 2-3 weeks", "sunlight_requirement": "partial_sun", "is_toxic_to_pets": True, "native_region": "Arabian Peninsula", "growth_rate": "slow"},
    {"common_name": "Lavender", "scientific_name": "Lavandula", "family": "Lamiaceae", "genus": "Lavandula", "category": "herb", "care_level": "easy", "watering_frequency": "Weekly", "sunlight_requirement": "full_sun", "is_toxic_to_pets": True, "native_region": "Mediterranean", "growth_rate": "moderate"},
    {"common_name": "Fiddle Leaf Fig", "scientific_name": "Ficus lyrata", "family": "Moraceae", "genus": "Ficus", "category": "tree", "care_level": "hard", "watering_frequency": "Weekly", "sunlight_requirement": "partial_sun", "is_toxic_to_pets": True, "native_region": "West Africa", "growth_rate": "moderate"},
    {"common_name": "Peace Lily", "scientific_name": "Spathiphyllum", "family": "Araceae", "genus": "Spathiphyllum", "category": "flowering", "care_level": "easy", "watering_frequency": "Weekly", "sunlight_requirement": "partial_shade", "is_toxic_to_pets": True, "native_region": "Americas", "growth_rate": "moderate"},
    {"common_name": "Pothos", "scientific_name": "Epipremnum aureum", "family": "Araceae", "genus": "Epipremnum", "category": "vine", "care_level": "easy", "watering_frequency": "Weekly", "sunlight_requirement": "partial_shade", "is_toxic_to_pets": True, "native_region": "Southeast Asia", "growth_rate": "fast"},
]


async def seed_plants():
    async with AsyncSessionLocal() as db:
        for data in PLANTS:
            plant = Plant(**data)
            db.add(plant)
        await db.commit()
        print(f"Seeded {len(PLANTS)} plants")


if __name__ == "__main__":
    asyncio.run(seed_plants())
