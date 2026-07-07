"""
ScanResult model — scan_results table.
Stores Plant.id API response for each scan.
"""

from sqlalchemy import Boolean, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class ScanResult(Base, TimestampMixin):
    __tablename__ = "scan_results"

    scan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("scans.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    plant_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("plants.id", ondelete="SET NULL"), nullable=True, index=True
    )
    disease_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("plant_diseases.id", ondelete="SET NULL"), nullable=True, index=True
    )
    identified_plant_name: Mapped[str] = mapped_column(String(255), nullable=True)
    identified_scientific_name: Mapped[str] = mapped_column(String(255), nullable=True)
    plant_confidence: Mapped[float] = mapped_column(Float, nullable=True)
    is_healthy: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    disease_name: Mapped[str] = mapped_column(String(255), nullable=True)
    disease_confidence: Mapped[float] = mapped_column(Float, nullable=True)
    disease_severity: Mapped[str] = mapped_column(
        String(20), nullable=True, comment="mild, moderate, severe, critical"
    )
    disease_cause: Mapped[str] = mapped_column(Text, nullable=True)
    disease_description: Mapped[str] = mapped_column(Text, nullable=True)
    raw_api_response: Mapped[str] = mapped_column(Text, nullable=True, comment="JSON string of full API response")
    extra_data: Mapped[str] = mapped_column(Text, nullable=True, comment="JSON string for 3D points and care charts")

    # Relationships
    scan = relationship("Scan", back_populates="result")
    plant = relationship("Plant", back_populates="scan_results")
    disease = relationship("PlantDisease", back_populates="scan_results")

    def __repr__(self):
        return f"<ScanResult(scan_id={self.scan_id}, plant={self.identified_plant_name})>"
