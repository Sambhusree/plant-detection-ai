"""
Treatment schemas — treatment plan request and response.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class TreatmentStepResponse(BaseModel):
    """Individual treatment step."""
    id: str
    week_number: int
    title: str
    description: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    application_method: Optional[str] = None
    timing: Optional[str] = None
    priority: str = "medium"
    order_index: int = 0

    class Config:
        from_attributes = True


class TreatmentPlanResponse(BaseModel):
    """Full treatment plan response."""
    id: str
    scan_id: str
    plant_name: str
    disease_name: str
    severity: Optional[str] = None
    overview: Optional[str] = None
    total_duration_weeks: Optional[int] = None
    environmental_adjustments: Optional[str] = None
    signs_of_recovery: Optional[str] = None
    escalation_triggers: Optional[str] = None
    additional_notes: Optional[str] = None
    steps: List[TreatmentStepResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


class TreatmentPlanRequest(BaseModel):
    """Manual treatment plan generation request."""
    scan_id: str
    plant_name: Optional[str] = None
    disease_name: Optional[str] = None
    severity: Optional[str] = None
