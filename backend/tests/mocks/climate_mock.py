"""Mock climate API responses."""

MOCK_WEATHER_RESPONSE = {
    "main": {"temp": 28.5, "humidity": 75, "feels_like": 32.0, "pressure": 1013},
    "weather": [{"main": "Clouds", "description": "scattered clouds"}],
    "wind": {"speed": 3.5},
    "name": "Mumbai",
}

MOCK_GEOCODING_RESPONSE = {
    "status": "OK",
    "results": [
        {
            "address_components": [
                {"long_name": "Mumbai", "types": ["locality"]},
                {"long_name": "Maharashtra", "types": ["administrative_area_level_1"]},
                {"long_name": "India", "types": ["country"]},
            ]
        }
    ],
}
