import json
import base64
from typing import Optional, Dict, Any
import httpx

from app.config.settings import get_settings
from app.utils.errors import ExternalServiceException
from app.utils.logger import logger

settings = get_settings()


class OpenAIService:
    """Service for OpenAI API integration."""

    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.model = settings.OPENAI_MODEL
        self.max_tokens = settings.OPENAI_MAX_TOKENS
        self.base_url = "https://api.openai.com/v1"

    async def identify_and_diagnose(self, image_bytes: bytes) -> Dict[str, Any]:
        """
        Identify plant, detect disease, and provide care data using OpenAI Vision.
        """
        if not self.api_key:
            raise ExternalServiceException("OpenAI", "API key not configured")

        # Encode image to base64 for OpenAI
        base64_image = base64.b64encode(image_bytes).decode('utf-8')

        prompt = """
        Analyze this plant image and provide a highly accurate diagnostic report.
        Respond ONLY with a JSON object in the following format:
        {
          "identification": {
            "plant_name": "Common name of the plant",
            "scientific_name": "Scientific name",
            "confidence": 0.98,
            "family": "Plant family",
            "description": "Short description"
          },
          "health": {
            "is_healthy": true/false,
            "disease_name": "Name of disease or 'Healthy'",
            "disease_confidence": 0.95,
            "severity": "mild/moderate/severe",
            "symptoms": ["list of visible symptoms"],
            "remedies": ["step by step instructions to fix the issue"],
            "prevention": ["how to avoid this in future"]
          },
          "care_requirements": {
            "water": {
              "level": "Low/Medium/High",
              "percentage": 75,
              "instructions": "Detailed watering schedule"
            },
            "fertilizer": {
              "level": "Low/Medium/High",
              "percentage": 40,
              "instructions": "Recommended fertilizer type and frequency"
            },
            "soil": {
              "type": "Loamy/Sandy/Clay/etc",
              "ph": "Ideal pH range",
              "instructions": "Detailed soil and potting mix requirements"
            },
            "sunlight": "Direct/Partial/Shade",
            "humidity": "Ideal humidity range"
          },
          "care_advice": [
            "Actionable tip 1 (e.g., 'Wipe leaves with a damp cloth every week')",
            "Actionable tip 2",
            "Actionable tip 3"
          ],
          "diagnostic_points": [
            {
              "x": 0.5,
              "y": 0.4,
              "label": "Point title",
              "detail": "Description of what is seen at this coordinate"
            }
          ]
        }
        
        Important: 
        1. The 'diagnostic_points' coordinates (x,y) should be normalized (0 to 1) pointing to specific issues on the leaves or stems if any.
        2. Provide exact remedies to remove any detected disease.
        3. Accuracy must be at least 98%.
        """

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {
                                "role": "user",
                                "content": [
                                    {"type": "text", "text": prompt},
                                    {
                                        "type": "image_url",
                                        "image_url": {
                                            "url": f"data:image/jpeg;base64,{base64_image}"
                                        }
                                    }
                                ]
                            }
                        ],
                        "max_tokens": self.max_tokens,
                        "response_format": {"type": "json_object"}
                    },
                )

                if response.status_code != 200:
                    logger.error(f"OpenAI Vision error: {response.status_code} - {response.text}")
                    raise ExternalServiceException("OpenAI", f"API returned {response.status_code}")

                data = response.json()
                content = data["choices"][0]["message"]["content"]
                return json.loads(content)

        except Exception as e:
            logger.error(f"OpenAI Vision error: {e}")
            raise ExternalServiceException("OpenAI", str(e))

    async def generate_treatment_plan(self, prompt: str) -> dict:
        """
        Generate a treatment plan using OpenAI API.
        Returns parsed JSON treatment plan.
        """
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model,
                        "max_tokens": self.max_tokens,
                        "response_format": {"type": "json_object"},
                        "messages": [
                            {
                                "role": "system",
                                "content": "You are a plant care expert. Return the response in strictly valid JSON format.",
                            },
                            {
                                "role": "user",
                                "content": prompt,
                            }
                        ],
                    },
                )

                if response.status_code != 200:
                    logger.error(f"OpenAI API error: {response.status_code} - {response.text}")
                    raise ExternalServiceException("OpenAI", f"API returned {response.status_code}")

                data = response.json()
                return self._parse_response(data)

        except httpx.TimeoutException:
            logger.error("OpenAI API timeout")
            raise ExternalServiceException("OpenAI", "Request timed out")
        except ExternalServiceException:
            raise
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise ExternalServiceException("OpenAI", str(e))

    def _parse_response(self, data: dict) -> dict:
        """Parse OpenAI API response and extract JSON treatment plan."""
        try:
            choices = data.get("choices", [])
            if not choices:
                raise ExternalServiceException("OpenAI", "Empty response")

            text = choices[0].get("message", {}).get("content", "")

            # Try to extract JSON from the response
            json_start = text.find("{")
            json_end = text.rfind("}") + 1

            if json_start == -1 or json_end == 0:
                logger.warning("OpenAI response does not contain JSON, returning as raw text")
                return {
                    "overview": text,
                    "total_duration_weeks": 4,
                    "steps": [],
                    "environmental_adjustments": "",
                    "signs_of_recovery": "",
                    "escalation_triggers": "",
                    "additional_notes": "",
                    "raw_response": text,
                }

            json_str = text[json_start:json_end]
            treatment_plan = json.loads(json_str)
            treatment_plan["raw_response"] = text

            return treatment_plan

        except json.JSONDecodeError as e:
            logger.warning(f"Failed to parse OpenAI JSON response: {e}")
            return {
                "overview": text if 'text' in dir() else "Treatment plan generated",
                "total_duration_weeks": 4,
                "steps": [],
                "environmental_adjustments": "",
                "signs_of_recovery": "",
                "escalation_triggers": "",
                "additional_notes": "",
                "raw_response": str(data),
            }
        except Exception as e:
            logger.error(f"Error parsing OpenAI response: {e}")
            raise ExternalServiceException("OpenAI", f"Failed to parse response: {e}")


# Singleton instance
openai_service = OpenAIService()
