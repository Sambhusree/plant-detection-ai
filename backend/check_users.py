import asyncio
import sys
import os

# Add parent directory to path
sys.path.append(os.getcwd())

from app.config.database import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select

async def check():
    async with AsyncSessionLocal() as db:
        res = await db.execute(select(User))
        users = res.scalars().all()
        print(f"TOTAL_USERS:{len(users)}")
        for u in users:
            print(f"USER:{u.email}")

if __name__ == "__main__":
    asyncio.run(check())
