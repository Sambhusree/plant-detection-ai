"""
Plant model — plants master table.
Contains known plant species data.
"""

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class Plant(Base, TimestampMixin):
    __tablename__ = "plants"

    common_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    scientific_name: Mapped[str] = mapped_column(String(255), nullable=True, index=True)
    family: Mapped[str] = mapped_column(String(100), nullable=True)
    genus: Mapped[str] = mapped_column(String(100), nullable=True)
    category: Mapped[str] = mapped_column(
        String(50), nullable=True, comment="flowering, succulent, tree, shrub, herb, fern, grass"
    )
    description: Mapped[str] = mapped_column(Text, nullable=True)
    care_level: Mapped[str] = mapped_column(String(20), nullable=True, comment="easy, moderate, hard")
    watering_frequency: Mapped[str] = mapped_column(String(50), nullable=True)
    sunlight_requirement: Mapped[str] = mapped_column(String(50), nullable=True)
    image_url: Mapped[str] = mapped_column(Text, nullable=True)
    is_toxic_to_pets: Mapped[bool] = mapped_column(default=False, nullable=False)
    is_toxic_to_humans: Mapped[bool] = mapped_column(default=False, nullable=False)
    native_region: Mapped[str] = mapped_column(String(255), nullable=True)
    growth_rate: Mapped[str] = mapped_column(String(20), nullable=True)
    max_height_cm: Mapped[int] = mapped_column(Integer, nullable=True)

    # Relationships
    diseases = relationship("PlantDisease", back_populates="plant", cascade="all, delete-orphan")
    scan_results = relationship("ScanResult", back_populates="plant")
    user_plants = relationship("UserPlant", back_populates="plant")

    def __repr__(self):
        return f"<Plant(id={self.id}, name={self.common_name})>"
