"""Test prompt builder."""
import pytest
from app.utils.prompt_builder import build_treatment_prompt


def test_basic_prompt():
    prompt = build_treatment_prompt(plant_name="Rose", disease_name="Black Spot", severity="moderate")
    assert "Rose" in prompt
    assert "Black Spot" in prompt
    assert "moderate" in prompt
    assert "JSON" in prompt


def test_prompt_with_climate():
    prompt = build_treatment_prompt(
        plant_name="Tomato", disease_name="Early Blight", severity="severe",
        temperature=28.5, humidity=75.0, season="summer", city="Mumbai", region="Maharashtra",
    )
    assert "28.5" in prompt
    assert "75" in prompt
    assert "summer" in prompt
    assert "Mumbai" in prompt


def test_prompt_with_pets_safety():
    prompt = build_treatment_prompt(
        plant_name="Monstera", disease_name="Root Rot", severity="severe",
        has_pets=True, has_children=True,
    )
    assert "SAFETY" in prompt
    assert "pet-safe" in prompt.lower() or "pets" in prompt.lower()


def test_prompt_with_preferences():
    prompt = build_treatment_prompt(
        plant_name="Snake Plant", disease_name="Root Rot", severity="moderate",
        plant_environment="indoor", soil_type="loamy",
    )
    assert "indoor" in prompt
    assert "loamy" in prompt
