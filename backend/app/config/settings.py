"""
Application settings using Pydantic BaseSettings.
All environment variables are loaded from .env file.
"""

from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # ── App ──────────────────────────────────────────────
    APP_NAME: str = "Plant Detection API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"
    CORS_ORIGINS: str = "http://localhost:8100,http://localhost:4200,http://localhost:61308,http://localhost:62846"

    DATABASE_URL: str = "sqlite+aiosqlite:///./plant_detection.db"

    # ── Redis ────────────────────────────────────────────
    REDIS_URL: str = "redis://localhost:6379/0"

    # ── JWT Authentication ───────────────────────────────
    JWT_SECRET_KEY: str = "super-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── Plant.id / Kindwise API ──────────────────────────
    PLANTID_API_KEY: str = ""
    PLANTID_API_URL: str = "https://plant.id/api/v3"

    # ── OpenAI GPT API ───────────────────────────────
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_MAX_TOKENS: int = 4096

    # ── OpenWeatherMap API ───────────────────────────────
    OPENWEATHERMAP_API_KEY: str = ""
    OPENWEATHERMAP_API_URL: str = "https://api.openweathermap.org/data/2.5"

    # ── Google Maps & Gemini ─────────────────────────────
    GOOGLE_GEOCODING_API_KEY: str = ""
    GOOGLE_GEOCODING_API_URL: str = "https://maps.googleapis.com/maps/api/geocode/json"
    GOOGLE_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-1.5-flash"

    # ── Cloudinary ───────────────────────────────────────
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    # ── Firebase ─────────────────────────────────────────
    FIREBASE_CREDENTIALS_PATH: str = ""

    # ── Razorpay ─────────────────────────────────────────
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""

    # ── Celery ───────────────────────────────────────────
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # ── Logging ──────────────────────────────────────────
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/app.log"

    # ── Image Processing ─────────────────────────────────
    MAX_IMAGE_SIZE_MB: int = 10
    IMAGE_COMPRESSION_QUALITY: int = 85

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance."""
    return Settings()
