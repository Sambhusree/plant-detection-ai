"""
Claude prompt builder — dynamically constructs prompts for treatment plan generation.
"""

from typing import Optional


def build_treatment_prompt(
    plant_name: str,
    disease_name: str,
    severity: str,
    temperature: Optional[float] = None,
    humidity: Optional[float] = None,
    season: Optional[str] = None,
    city: Optional[str] = None,
    region: Optional[str] = None,
    plant_environment: Optional[str] = None,
    soil_type: Optional[str] = None,
    has_pets: Optional[bool] = None,
    has_children: Optional[bool] = None,
) -> str:
    """
    Build a detailed prompt for Claude to generate a treatment plan.
    """

    # Climate context
    climate_section = ""
    if any([temperature, humidity, season, city]):
        climate_parts = []
        if city and region:
            climate_parts.append(f"Location: {city}, {region}")
        if temperature is not None:
            climate_parts.append(f"Temperature: {temperature}°C")
        if humidity is not None:
            climate_parts.append(f"Humidity: {humidity}%")
        if season:
            climate_parts.append(f"Season: {season}")
        climate_section = f"""
## Current Climate Conditions
{chr(10).join('- ' + p for p in climate_parts)}
"""

    # User preferences context
    preferences_section = ""
    pref_parts = []
    if plant_environment:
        pref_parts.append(f"Plant location: {plant_environment}")
    if soil_type:
        pref_parts.append(f"Soil type: {soil_type}")
    if has_pets is not None:
        pref_parts.append(f"Pets in home: {'Yes' if has_pets else 'No'}")
    if has_children is not None:
        pref_parts.append(f"Children in home: {'Yes' if has_children else 'No'}")

    if pref_parts:
        preferences_section = f"""
## User Environment
{chr(10).join('- ' + p for p in pref_parts)}
"""

    # Safety warning
    safety_section = ""
    if has_pets or has_children:
        safety_section = """
## IMPORTANT SAFETY NOTE
The user has pets and/or children at home. All recommended treatments MUST be pet-safe and child-safe. 
If a treatment involves chemicals, explicitly warn about safety precautions and suggest safer alternatives.
"""

    prompt = f"""You are an expert plant pathologist and horticulturist. Analyze the following plant disease and provide a comprehensive, actionable treatment plan.

## Plant Information
- **Plant species**: {plant_name}
- **Disease detected**: {disease_name}
- **Severity level**: {severity}
{climate_section}
{preferences_section}
{safety_section}

## Required Output Format (respond in valid JSON)
Provide your response as a JSON object with the following structure:
{{
    "overview": "Brief summary of the disease and treatment approach",
    "total_duration_weeks": <number>,
    "steps": [
        {{
            "week_number": <number>,
            "title": "Step title",
            "description": "Detailed description of what to do",
            "dosage": "Exact quantities and measurements (e.g., '2 tablespoons per gallon of water')",
            "frequency": "How often to apply (e.g., 'Every 3 days', 'Once weekly')",
            "application_method": "How to apply the treatment",
            "timing": "Best time of day to apply (morning/evening/any)",
            "priority": "high/medium/low"
        }}
    ],
    "environmental_adjustments": "Changes to environment that will help recovery",
    "signs_of_recovery": "What improvements to look for",
    "escalation_triggers": "Warning signs that treatment isn't working and professional help may be needed",
    "additional_notes": "Any extra advice or precautions"
}}

## Guidelines
1. Be SPECIFIC with dosages — use exact measurements, not vague terms
2. Provide a week-by-week schedule, typically 2-6 weeks
3. Consider the climate conditions when recommending treatment timing
4. If the plant is indoors, avoid treatments that produce harmful fumes
5. Prioritize organic/natural treatments when possible, especially if pets/children are present
6. Include both immediate actions and long-term maintenance
7. Each week should have clear, actionable steps
8. Mention specific product names or active ingredients when relevant
"""

    return prompt.strip()


def build_identification_enhancement_prompt(
    plant_name: str,
    confidence: float,
    scientific_name: Optional[str] = None,
) -> str:
    """Build a prompt to get additional plant care information."""

    prompt = f"""Provide brief care information for the following plant in JSON format:

Plant: {plant_name}
Scientific name: {scientific_name or 'Unknown'}
Identification confidence: {confidence:.1%}

Respond with JSON:
{{
    "care_level": "easy/moderate/hard",
    "watering": "Brief watering advice",
    "sunlight": "Sunlight requirements",
    "common_issues": ["List of common diseases/pests"],
    "fun_fact": "One interesting fact about this plant"
}}
"""
    return prompt.strip()
