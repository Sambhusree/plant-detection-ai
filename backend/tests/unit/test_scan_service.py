"""Test scan service."""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock


@pytest.mark.asyncio
async def test_scan_service_initialization():
    from app.services.internal.scan_service import ScanService
    service = ScanService()
    assert service is not None


@pytest.mark.asyncio
async def test_build_response():
    from app.services.internal.scan_service import ScanService
    service = ScanService()

    scan = MagicMock()
    scan.id = "scan-1"
    scan.image_url = "https://example.com/image.jpg"
    scan.status = "completed"
    scan.city = "Test City"
    scan.region = "Test Region"
    scan.latitude = 12.0
    scan.longitude = 77.0
    scan.temperature = 25.0
    scan.humidity = 60.0
    scan.season = "summer"
    scan.created_at = MagicMock()
    scan.created_at.isoformat.return_value = "2024-01-01T00:00:00"

    result = MagicMock()
    result.identified_plant_name = "Rose"
    result.identified_scientific_name = "Rosa"
    result.plant_confidence = 0.95
    result.is_healthy = False
    result.disease_name = "Black Spot"
    result.disease_confidence = 0.87
    result.disease_severity = "moderate"
    result.disease_cause = "Fungal"
    result.disease_description = "Dark spots on leaves"

    response = service._build_response(scan, result, None)

    assert response["scan_id"] == "scan-1"
    assert response["identification"]["plant_name"] == "Rose"
    assert response["health"]["disease_name"] == "Black Spot"
    assert response["status"] == "completed"
