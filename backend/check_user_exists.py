import asyncio
from sqlalchemy import select
from app.config.database import engine, init_db
from app.models.user import User

async def check_user():
    await init_db()
    async with engine.connect() as conn:
        result = await conn.execute(select(User).where(User.email == "sambhusree52@gmail.com"))
        user = result.fetchone()
        if user:
            print(f"User found: {user}")
        else:
            print("User not found")

if __name__ == "__main__":
    asyncio.run(check_user())
