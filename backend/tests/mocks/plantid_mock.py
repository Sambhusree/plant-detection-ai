"""Mock Plant.id API responses."""

MOCK_IDENTIFICATION_RESPONSE = {
    "result": {
        "classification": {
            "suggestions": [
                {
                    "name": "Rose",
                    "probability": 0.95,
                    "details": {
                        "scientific_name": "Rosa",
                        "taxonomy": {"family": "Rosaceae", "genus": "Rosa"},
                    },
                }
            ]
        }
    }
}

MOCK_HEALTH_RESPONSE = {
    "result": {
        "is_healthy": {"binary": False, "probability": 0.15},
        "disease": {
            "suggestions": [
                {
                    "name": "Black Spot",
                    "probability": 0.87,
                    "details": {
                        "description": "Black spot is a fungal disease",
                        "cause": "Diplocarpon rosae fungus",
                    },
                }
            ]
        },
    }
}
