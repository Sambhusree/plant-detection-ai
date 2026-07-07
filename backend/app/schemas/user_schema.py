"""
User schemas — profile, preferences.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserResponse(BaseModel):
    """User profile response."""
    id: str
    email: str
    username: str
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: bool
    is_verified: bool
    city: Optional[str] = None
    region: Optional[str] = None
    country: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    """Update user profile."""
    full_name: Optional[str] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    avatar_url: Optional[str] = None


class UpdateLocationRequest(BaseModel):
    """Update user location."""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class UserPreferenceRequest(BaseModel):
    """User preferences — post-scan questions."""
    plant_environment: Optional[str] = Field(None, pattern="^(indoor|outdoor|both)$")
    has_pets: Optional[bool] = None
    has_children: Optional[bool] = None
    soil_type: Optional[str] = Field(None, max_length=50)
    experience_level: Optional[str] = Field(None, pattern="^(beginner|intermediate|expert)$")
    notification_enabled: Optional[bool] = None


class UserPreferenceResponse(BaseModel):
    """User preferences response."""
    id: str
    user_id: str
    plant_environment: Optional[str] = None
    has_pets: Optional[bool] = None
    has_children: Optional[bool] = None
    soil_type: Optional[str] = None
    experience_level: Optional[str] = None
    notification_enabled: bool = True
    preferences_completed: bool = False

    class Config:
        from_attributes = True
