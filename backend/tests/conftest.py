"""Pytest configuration and fixtures."""
import asyncio
import pytest
import pytest_asyncio
from unittest.mock import AsyncMock, MagicMock

from app.config.settings import Settings


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def mock_db():
    db = AsyncMock()
    db.execute = AsyncMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    db.rollback = AsyncMock()
    db.add = MagicMock()
    return db


@pytest.fixture
def test_settings():
    return Settings(
        DATABASE_URL="mysql+aiomysql://test:test@localhost:3306/test_db",
        REDIS_URL="redis://localhost:6379/15",
        JWT_SECRET_KEY="test-secret-key",
        PLANTID_API_KEY="test-plantid-key",
        OPENAI_API_KEY="test-openai-key",
        OPENWEATHERMAP_API_KEY="test-weather-key",
        GOOGLE_GEOCODING_API_KEY="test-geo-key",
    )


@pytest.fixture
def mock_user():
    user = MagicMock()
    user.id = "test-user-id"
    user.email = "test@example.com"
    user.username = "testuser"
    user.full_name = "Test User"
    user.is_active = True
    user.latitude = 12.9716
    user.longitude = 77.5946
    user.city = "Bangalore"
    user.region = "Karnataka"
    user.fcm_token = "test-fcm-token"
    return user
