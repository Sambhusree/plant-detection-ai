"""
Google Geocoding API service — reverse geocoding.
"""

import httpx

from app.config.settings import get_settings
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger

settings = get_settings()


class GeocodingService:
    """Service for Google Geocoding API integration."""

    def __init__(self):
        self.api_key = settings.GOOGLE_GEOCODING_API_KEY
        self.base_url = settings.GOOGLE_GEOCODING_API_URL

    async def reverse_geocode(self, latitude: float, longitude: float) -> dict:
        """
        Reverse geocode GPS coordinates to city/region.
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    self.base_url,
                    params={
                        "latlng": f"{latitude},{longitude}",
                        "key": self.api_key,
                        "result_type": "locality|administrative_area_level_1|country",
                    },
                )

                if response.status_code != 200:
                    logger.error(f"Geocoding API error: {response.status_code}")
                    raise ExternalServiceException("Geocoding", f"API returned {response.status_code}")

                data = response.json()

                if data.get("status") != "OK":
                    logger.warning(f"Geocoding API status: {data.get('status')}")
                    return {"city": None, "region": None, "country": None}

                return self._parse_geocoding(data)

        except httpx.TimeoutException:
            logger.error("Geocoding API timeout")
            raise ExternalServiceException("Geocoding", "Request timed out")
        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"Geocoding API error: {e}")
            raise ExternalServiceException("Geocoding", str(e))

    def _parse_geocoding(self, data: dict) -> dict:
        """Parse Google Geocoding response."""
        result = {"city": None, "region": None, "country": None}

        try:
            results = data.get("results", [])
            if not results:
                return result

            for component in results[0].get("address_components", []):
                types = component.get("types", [])
                if "locality" in types:
                    result["city"] = component.get("long_name")
                elif "administrative_area_level_1" in types:
                    result["region"] = component.get("long_name")
                elif "country" in types:
                    result["country"] = component.get("long_name")

        except Exception as e:
            logger.warning(f"Error parsing geocoding response: {e}")

        return result


# Singleton instance
geocoding_service = GeocodingService()
