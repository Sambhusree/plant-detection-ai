"""
UserPlant model — user_plants table.
Plants saved by users from scan results.
"""

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class UserPlant(Base, TimestampMixin):
    __tablename__ = "user_plants"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    plant_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("plants.id", ondelete="SET NULL"), nullable=True, index=True
    )
    nickname: Mapped[str] = mapped_column(String(100), nullable=True)
    plant_name: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[str] = mapped_column(String(20), nullable=True, comment="indoor or outdoor")
    image_url: Mapped[str] = mapped_column(Text, nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=True)
    health_status: Mapped[str] = mapped_column(
        String(20), default="healthy", nullable=False, comment="healthy, warning, critical"
    )

    # Relationships
    user = relationship("User", back_populates="user_plants")
    plant = relationship("Plant", back_populates="user_plants")
    scans = relationship("Scan", back_populates="user_plant")

    def __repr__(self):
        return f"<UserPlant(id={self.id}, name={self.plant_name})>"
