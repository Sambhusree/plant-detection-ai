"""Seed default admin user."""
import asyncio
from app.config.database import AsyncSessionLocal
from app.models.admin import Admin
from app.utils.security import hash_password


async def seed_admin():
    async with AsyncSessionLocal() as db:
        admin = Admin(
            email="admin@plantdetection.com",
            username="admin",
            hashed_password=hash_password("admin123456"),
            full_name="System Administrator",
            role="super_admin",
        )
        db.add(admin)
        await db.commit()
        print("Admin user seeded")


if __name__ == "__main__":
    asyncio.run(seed_admin())
