"""
UserPreference model — user_preferences table.
Stores user-specific settings asked after first scan.
"""

from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class UserPreference(Base, TimestampMixin):
    __tablename__ = "user_preferences"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    plant_environment: Mapped[str] = mapped_column(
        String(20), nullable=True, comment="indoor or outdoor"
    )
    has_pets: Mapped[bool] = mapped_column(Boolean, nullable=True)
    has_children: Mapped[bool] = mapped_column(Boolean, nullable=True)
    soil_type: Mapped[str] = mapped_column(
        String(50), nullable=True, comment="clay, sandy, loamy, peaty, chalky, silty"
    )
    experience_level: Mapped[str] = mapped_column(
        String(20), nullable=True, comment="beginner, intermediate, expert"
    )
    notification_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    preferences_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    user = relationship("User", back_populates="preferences")

    def __repr__(self):
        return f"<UserPreference(user_id={self.user_id})>"
