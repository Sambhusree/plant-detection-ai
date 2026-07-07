"""
PlantDisease model — plant_diseases table.
Known diseases that can affect plants.
"""

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class PlantDisease(Base, TimestampMixin):
    __tablename__ = "plant_diseases"

    plant_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("plants.id", ondelete="CASCADE"), nullable=False, index=True
    )
    disease_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    scientific_name: Mapped[str] = mapped_column(String(255), nullable=True)
    category: Mapped[str] = mapped_column(
        String(50), nullable=True, comment="fungal, bacterial, viral, pest, nutrient_deficiency, environmental"
    )
    description: Mapped[str] = mapped_column(Text, nullable=True)
    symptoms: Mapped[str] = mapped_column(Text, nullable=True)
    causes: Mapped[str] = mapped_column(Text, nullable=True)
    prevention: Mapped[str] = mapped_column(Text, nullable=True)
    severity_range: Mapped[str] = mapped_column(
        String(20), nullable=True, comment="mild, moderate, severe, critical"
    )
    image_url: Mapped[str] = mapped_column(Text, nullable=True)
    is_contagious: Mapped[bool] = mapped_column(default=False, nullable=False)

    # Relationships
    plant = relationship("Plant", back_populates="diseases")
    scan_results = relationship("ScanResult", back_populates="disease")

    def __repr__(self):
        return f"<PlantDisease(id={self.id}, name={self.disease_name})>"
