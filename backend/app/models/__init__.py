"""
Models package — exports all SQLAlchemy models.
Import this module to ensure all models are registered with Base.metadata.
"""

from app.models.base import Base, TimestampMixin
from app.models.user import User
from app.models.user_preference import UserPreference
from app.models.plant import Plant
from app.models.plant_disease import PlantDisease
from app.models.user_plant import UserPlant
from app.models.scan import Scan
from app.models.scan_result import ScanResult
from app.models.treatment_plan import TreatmentPlan
from app.models.treatment_step import TreatmentStep
from app.models.notification import Notification
from app.models.admin import Admin

__all__ = [
    "Base",
    "TimestampMixin",
    "User",
    "UserPreference",
    "Plant",
    "PlantDisease",
    "UserPlant",
    "Scan",
    "ScanResult",
    "TreatmentPlan",
    "TreatmentStep",
    "Notification",
    "Admin",
]
