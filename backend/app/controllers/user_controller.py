"""User controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.user_schema import UpdateProfileRequest, UserPreferenceRequest, UpdateLocationRequest
from app.services.internal.user_service import user_service
from app.utils.response import success_response
from app.models.user import User


class UserController:
    async def get_profile(self, db: AsyncSession, user: User):
        return success_response(data={
            "id": user.id, "email": user.email, "username": user.username,
            "full_name": user.full_name, "phone": user.phone,
            "avatar_url": user.avatar_url, "city": user.city,
            "region": user.region, "country": user.country,
        })

    async def update_profile(self, db: AsyncSession, user: User, data: UpdateProfileRequest):
        updated = await user_service.update_profile(db, user, data)
        return success_response(data={"message": "Profile updated"})

    async def update_location(self, db: AsyncSession, user: User, data: UpdateLocationRequest):
        await user_service.update_location(db, user, data)
        return success_response(data={"message": "Location updated"})

    async def get_preferences(self, db: AsyncSession, user_id: str):
        prefs = await user_service.get_preferences(db, user_id)
        return success_response(data={
            "plant_environment": prefs.plant_environment, "has_pets": prefs.has_pets,
            "has_children": prefs.has_children, "soil_type": prefs.soil_type,
            "experience_level": prefs.experience_level,
            "notification_enabled": prefs.notification_enabled,
            "preferences_completed": prefs.preferences_completed,
        })

    async def update_preferences(self, db: AsyncSession, user_id: str, data: UserPreferenceRequest):
        prefs = await user_service.update_preferences(db, user_id, data)
        return success_response(data={"message": "Preferences updated"})

user_controller = UserController()
