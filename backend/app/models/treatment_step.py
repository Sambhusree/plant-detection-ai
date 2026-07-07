"""
TreatmentStep model — treatment_steps table.
Individual steps within a treatment plan.
"""

from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class TreatmentStep(Base, TimestampMixin):
    __tablename__ = "treatment_steps"

    treatment_plan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("treatment_plans.id", ondelete="CASCADE"), nullable=False, index=True
    )
    week_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    dosage: Mapped[str] = mapped_column(String(255), nullable=True)
    frequency: Mapped[str] = mapped_column(String(100), nullable=True)
    application_method: Mapped[str] = mapped_column(String(255), nullable=True)
    timing: Mapped[str] = mapped_column(String(100), nullable=True, comment="morning, evening, any")
    priority: Mapped[str] = mapped_column(String(20), default="medium", comment="high, medium, low")
    order_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    treatment_plan = relationship("TreatmentPlan", back_populates="steps")

    def __repr__(self):
        return f"<TreatmentStep(week={self.week_number}, title={self.title})>"
