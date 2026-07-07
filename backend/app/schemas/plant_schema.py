"""
Plant schemas — plant library and user plants.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class PlantResponse(BaseModel):
    """Plant library item response."""
    id: str
    common_name: str
    scientific_name: Optional[str] = None
    family: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    care_level: Optional[str] = None
    watering_frequency: Optional[str] = None
    sunlight_requirement: Optional[str] = None
    image_url: Optional[str] = None
    is_toxic_to_pets: bool = False
    is_toxic_to_humans: bool = False

    class Config:
        from_attributes = True


class PlantDetailResponse(PlantResponse):
    """Detailed plant response with diseases."""
    genus: Optional[str] = None
    native_region: Optional[str] = None
    growth_rate: Optional[str] = None
    max_height_cm: Optional[int] = None
    diseases: List[dict] = []


class PlantDiseaseResponse(BaseModel):
    """Plant disease response."""
    id: str
    disease_name: str
    category: Optional[str] = None
    description: Optional[str] = None
    symptoms: Optional[str] = None
    severity_range: Optional[str] = None
    is_contagious: bool = False

    class Config:
        from_attributes = True


class SavePlantRequest(BaseModel):
    """Save plant to user collection."""
    plant_id: Optional[str] = None
    plant_name: str = Field(..., max_length=255)
    nickname: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, pattern="^(indoor|outdoor)$")
    image_url: Optional[str] = None
    notes: Optional[str] = None
    scan_id: Optional[str] = None


class UserPlantResponse(BaseModel):
    """User's saved plant response."""
    id: str
    plant_name: str
    nickname: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    health_status: str = "healthy"
    notes: Optional[str] = None
    created_at: datetime
    scan_count: int = 0

    class Config:
        from_attributes = True


class UserPlantDetailResponse(UserPlantResponse):
    """Detailed user plant with scan history."""
    scans: List[dict] = []
