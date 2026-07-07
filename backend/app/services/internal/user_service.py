"""
User service — profile management and preferences.
"""

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.user_schema import UpdateProfileRequest, UserPreferenceRequest, UpdateLocationRequest
from app.services.external.geocoding_service import geocoding_service
from app.utils.errors import NotFoundException
from app.utils.logger import logger


class UserService:
    """User profile and preferences service."""

    async def get_profile(self, db: AsyncSession, user_id: str) -> User:
        """Get user profile."""
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user:
            raise NotFoundException("User not found")
        return user

    async def update_profile(
        self, db: AsyncSession, user: User, data: UpdateProfileRequest
    ) -> User:
        """Update user profile fields."""
        if data.full_name is not None:
            user.full_name = data.full_name
        if data.phone is not None:
            user.phone = data.phone
        if data.avatar_url is not None:
            user.avatar_url = data.avatar_url

        await db.flush()
        logger.info(f"Profile updated for user: {user.email}")
        return user

    async def update_location(
        self, db: AsyncSession, user: User, data: UpdateLocationRequest
    ) -> User:
        """Update user location using GPS coordinates."""
        user.latitude = data.latitude
        user.longitude = data.longitude

        # Reverse geocode to get city/region
        try:
            geo_data = await geocoding_service.reverse_geocode(data.latitude, data.longitude)
            user.city = geo_data.get("city")
            user.region = geo_data.get("region")
            user.country = geo_data.get("country")
        except Exception as e:
            logger.warning(f"Geocoding failed for user {user.id}: {e}")

        await db.flush()
        logger.info(f"Location updated for user: {user.email}")
        return user

    async def get_preferences(self, db: AsyncSession, user_id: str) -> UserPreference:
        """Get user preferences."""
        result = await db.execute(
            select(UserPreference).where(UserPreference.user_id == user_id)
        )
        prefs = result.scalar_one_or_none()
        if not prefs:
            # Create default preferences
            prefs = UserPreference(user_id=user_id)
            db.add(prefs)
            await db.flush()
        return prefs

    async def update_preferences(
        self, db: AsyncSession, user_id: str, data: UserPreferenceRequest
    ) -> UserPreference:
        """Update user preferences (post-scan questions)."""
        prefs = await self.get_preferences(db, user_id)

        if data.plant_environment is not None:
            prefs.plant_environment = data.plant_environment
        if data.has_pets is not None:
            prefs.has_pets = data.has_pets
        if data.has_children is not None:
            prefs.has_children = data.has_children
        if data.soil_type is not None:
            prefs.soil_type = data.soil_type
        if data.experience_level is not None:
            prefs.experience_level = data.experience_level
        if data.notification_enabled is not None:
            prefs.notification_enabled = data.notification_enabled

        # Mark preferences as completed if key fields are filled
        if prefs.plant_environment and prefs.soil_type and prefs.has_pets is not None:
            prefs.preferences_completed = True

        await db.flush()
        logger.info(f"Preferences updated for user: {user_id}")
        return prefs

    async def update_fcm_token(self, db: AsyncSession, user: User, fcm_token: str) -> None:
        """Update user's FCM token for push notifications."""
        user.fcm_token = fcm_token
        await db.flush()


# Singleton
user_service = UserService()
