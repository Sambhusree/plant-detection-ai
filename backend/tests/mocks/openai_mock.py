"""Mock OpenAI API responses."""

MOCK_TREATMENT_RESPONSE = {
    "choices": [
        {
            "message": {
                "content": '{"overview": "Treatment for Black Spot on Rose", "total_duration_weeks": 4, "steps": [{"week_number": 1, "title": "Remove Infected Leaves", "description": "Prune all leaves showing black spots", "dosage": "N/A", "frequency": "Once", "application_method": "Manual pruning", "timing": "morning", "priority": "high"}, {"week_number": 2, "title": "Apply Fungicide", "description": "Apply neem oil solution", "dosage": "2 tablespoons per gallon of water", "frequency": "Every 7 days", "application_method": "Spray on leaves", "timing": "evening", "priority": "high"}], "environmental_adjustments": "Improve air circulation", "signs_of_recovery": "New healthy leaf growth", "escalation_triggers": "Spreading to stems", "additional_notes": "Avoid overhead watering"}'
            }
        }
    ]
}
