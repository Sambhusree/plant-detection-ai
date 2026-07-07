"""
Plant.id / Kindwise API service — plant identification and disease detection.
"""

import httpx
from typing import Optional

from app.config.settings import get_settings
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger

settings = get_settings()


class PlantIdService:
    """Service for Plant.id API integration."""

    def __init__(self):
        self.api_key = settings.PLANTID_API_KEY
        self.base_url = settings.PLANTID_API_URL

    async def identify_plant(self, image_base64: str) -> dict:
        """
        Identify a plant species from an image using Plant.id API.
        Returns species name, confidence, and health assessment.
        """
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/identification",
                    headers={
                        "Api-Key": self.api_key,
                        "Content-Type": "application/json",
                    },
                    json={
                        "images": [image_base64],
                        "latitude": None,
                        "longitude": None,
                        "similar_images": True,
                    },
                )

                if response.status_code != 200 and response.status_code != 201:
                    logger.error(f"Plant.id API error: {response.status_code} - {response.text}")
                    raise ExternalServiceException("Plant.id", f"API returned {response.status_code}")

                data = response.json()
                return self._parse_identification(data)

        except httpx.TimeoutException:
            logger.error("Plant.id API timeout")
            raise ExternalServiceException("Plant.id", "Request timed out")
        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"Plant.id API error: {e}")
            raise ExternalServiceException("Plant.id", str(e))

    async def detect_disease(self, image_base64: str) -> dict:
        """
        Detect plant diseases from an image using Plant.id health assessment.
        """
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/health_assessment",
                    headers={
                        "Api-Key": self.api_key,
                        "Content-Type": "application/json",
                    },
                    json={
                        "images": [image_base64],
                        "latitude": None,
                        "longitude": None,
                        "similar_images": True,
                    },
                )

                if response.status_code != 200 and response.status_code != 201:
                    logger.error(f"Plant.id health API error: {response.status_code}")
                    raise ExternalServiceException("Plant.id", f"API returned {response.status_code}")

                data = response.json()
                return self._parse_health_assessment(data)

        except httpx.TimeoutException:
            logger.error("Plant.id health API timeout")
            raise ExternalServiceException("Plant.id", "Request timed out")
        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"Plant.id health API error: {e}")
            raise ExternalServiceException("Plant.id", str(e))

    async def identify_and_assess(self, image_base64: str) -> dict:
        """
        Combined identification and health assessment.
        Uses asyncio.gather for parallel calls when available.
        """
        import asyncio

        try:
            identification, health = await asyncio.gather(
                self.identify_plant(image_base64),
                self.detect_disease(image_base64),
                return_exceptions=True,
            )

            result = {
                "identification": identification if not isinstance(identification, Exception) else None,
                "health": health if not isinstance(health, Exception) else None,
            }

            # If both failed, raise
            if result["identification"] is None and result["health"] is None:
                raise ExternalServiceException("Plant.id", "Both identification and health assessment failed")

            return result

        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"Plant.id combined API error: {e}")
            raise ExternalServiceException("Plant.id", str(e))

    def _parse_identification(self, data: dict) -> dict:
        """Parse Plant.id identification response."""
        result = {
            "plant_name": None,
            "scientific_name": None,
            "confidence": 0.0,
            "family": None,
            "genus": None,
            "similar_images": [],
        }

        try:
            if "result" in data and "classification" in data["result"]:
                suggestions = data["result"]["classification"].get("suggestions", [])
                if suggestions:
                    top = suggestions[0]
                    result["plant_name"] = top.get("name")
                    result["confidence"] = top.get("probability", 0.0)

                    details = top.get("details", {})
                    if details:
                        result["scientific_name"] = details.get("scientific_name")
                        taxonomy = details.get("taxonomy", {})
                        result["family"] = taxonomy.get("family")
                        result["genus"] = taxonomy.get("genus")
        except Exception as e:
            logger.warning(f"Error parsing Plant.id identification: {e}")

        return result

    def _parse_health_assessment(self, data: dict) -> dict:
        """Parse Plant.id health assessment response."""
        result = {
            "is_healthy": True,
            "disease_name": None,
            "disease_confidence": 0.0,
            "disease_severity": None,
            "disease_cause": None,
            "disease_description": None,
            "diseases": [],
        }

        try:
            if "result" in data and "disease" in data["result"]:
                disease_data = data["result"]["disease"]
                suggestions = disease_data.get("suggestions", [])

                result["is_healthy"] = data["result"].get("is_healthy", {}).get("binary", True)

                if suggestions:
                    top = suggestions[0]
                    result["disease_name"] = top.get("name")
                    result["disease_confidence"] = top.get("probability", 0.0)

                    details = top.get("details", {})
                    if details:
                        result["disease_description"] = details.get("description")
                        result["disease_cause"] = details.get("cause")
                        treatment = details.get("treatment", {})
                        # Parse severity from probability
                        prob = result["disease_confidence"]
                        if prob >= 0.8:
                            result["disease_severity"] = "severe"
                        elif prob >= 0.5:
                            result["disease_severity"] = "moderate"
                        else:
                            result["disease_severity"] = "mild"

                    # Store all diseases
                    for s in suggestions[:5]:
                        result["diseases"].append({
                            "name": s.get("name"),
                            "probability": s.get("probability", 0),
                        })

        except Exception as e:
            logger.warning(f"Error parsing health assessment: {e}")

        return result


# Singleton instance
plantid_service = PlantIdService()
