"""
OpenWeatherMap API service — climate data fetching.
"""

from typing import Optional

import httpx

from app.config.settings import get_settings
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger

settings = get_settings()


class ClimateService:
    """Service for OpenWeatherMap API integration."""

    def __init__(self):
        self.api_key = settings.OPENWEATHERMAP_API_KEY
        self.base_url = settings.OPENWEATHERMAP_API_URL

    async def get_weather(self, latitude: float, longitude: float) -> dict:
        """
        Get current weather data for given coordinates.
        Returns temperature, humidity, weather description, and season.
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    f"{self.base_url}/weather",
                    params={
                        "lat": latitude,
                        "lon": longitude,
                        "appid": self.api_key,
                        "units": "metric",
                    },
                )

                if response.status_code != 200:
                    logger.error(f"OpenWeatherMap API error: {response.status_code}")
                    raise ExternalServiceException("OpenWeatherMap", f"API returned {response.status_code}")

                data = response.json()
                return self._parse_weather(data)

        except httpx.TimeoutException:
            logger.error("OpenWeatherMap API timeout")
            raise ExternalServiceException("OpenWeatherMap", "Request timed out")
        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"OpenWeatherMap API error: {e}")
            raise ExternalServiceException("OpenWeatherMap", str(e))

    def _parse_weather(self, data: dict) -> dict:
        """Parse OpenWeatherMap response."""
        import datetime

        main = data.get("main", {})
        weather = data.get("weather", [{}])[0] if data.get("weather") else {}

        # Determine season from month
        month = datetime.datetime.utcnow().month
        if month in [3, 4, 5]:
            season = "spring"
        elif month in [6, 7, 8]:
            season = "summer"
        elif month in [9, 10, 11]:
            season = "autumn"
        else:
            season = "winter"

        return {
            "temperature": main.get("temp"),
            "humidity": main.get("humidity"),
            "feels_like": main.get("feels_like"),
            "pressure": main.get("pressure"),
            "weather_description": weather.get("description", ""),
            "weather_main": weather.get("main", ""),
            "season": season,
            "wind_speed": data.get("wind", {}).get("speed"),
            "city_name": data.get("name"),
        }


# Singleton instance
climate_service = ClimateService()
