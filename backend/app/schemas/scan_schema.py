"""
Scan schemas — scan requests and responses.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ScanRequest(BaseModel):
    """Plant scan request."""
    image_base64: str = Field(..., description="Base64 encoded plant image")
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    user_plant_id: Optional[str] = None


class ScanResultResponse(BaseModel):
    """Scan identification result."""
    scan_id: str
    identified_plant_name: Optional[str] = None
    identified_scientific_name: Optional[str] = None
    plant_confidence: Optional[float] = None
    is_healthy: bool = True
    disease_name: Optional[str] = None
    disease_confidence: Optional[float] = None
    disease_severity: Optional[str] = None
    disease_cause: Optional[str] = None
    disease_description: Optional[str] = None
    image_url: Optional[str] = None
    extra_data: Optional[str] = None

    class Config:
        from_attributes = True


class ScanResponse(BaseModel):
    """Full scan response with result and treatment."""
    id: str
    user_id: str
    image_url: str
    status: str
    city: Optional[str] = None
    region: Optional[str] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    season: Optional[str] = None
    result: Optional[ScanResultResponse] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ScanHistoryItem(BaseModel):
    """Scan history list item."""
    id: str
    image_url: str
    status: str
    plant_name: Optional[str] = None
    disease_name: Optional[str] = None
    disease_severity: Optional[str] = None
    is_healthy: Optional[bool] = True
    created_at: datetime


class ScanHistoryResponse(BaseModel):
    """Paginated scan history."""
    scans: List[ScanHistoryItem]
    total: int
    page: int
    page_size: int
