"""
TreatmentPlan model — treatment_plans table.
Stores Claude-generated treatment plans.
"""

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class TreatmentPlan(Base, TimestampMixin):
    __tablename__ = "treatment_plans"

    scan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("scans.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    plant_name: Mapped[str] = mapped_column(String(255), nullable=False)
    disease_name: Mapped[str] = mapped_column(String(255), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=True)
    overview: Mapped[str] = mapped_column(Text, nullable=True)
    total_duration_weeks: Mapped[int] = mapped_column(Integer, nullable=True)
    environmental_adjustments: Mapped[str] = mapped_column(Text, nullable=True)
    signs_of_recovery: Mapped[str] = mapped_column(Text, nullable=True)
    escalation_triggers: Mapped[str] = mapped_column(Text, nullable=True)
    additional_notes: Mapped[str] = mapped_column(Text, nullable=True)
    raw_ai_response: Mapped[str] = mapped_column(Text, nullable=True)

    # Relationships
    scan = relationship("Scan", back_populates="treatment_plan")
    steps = relationship("TreatmentStep", back_populates="treatment_plan", cascade="all, delete-orphan", order_by="TreatmentStep.week_number")

    def __repr__(self):
        return f"<TreatmentPlan(id={self.id}, plant={self.plant_name})>"
