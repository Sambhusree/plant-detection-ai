"""Test treatment service."""
import pytest
from unittest.mock import MagicMock


def test_treatment_service_exists():
    from app.services.internal.treatment_service import TreatmentService
    service = TreatmentService()
    assert service is not None
