"""
Notification type constants.
"""

SCAN_REMINDER = "scan_reminder"
TREATMENT_UPDATE = "treatment_update"
TREATMENT_FOLLOWUP = "treatment_followup"
SYSTEM_NOTIFICATION = "system"
PROMOTIONAL = "promotional"
PLANT_HEALTH_ALERT = "plant_health_alert"

ALL_NOTIFICATION_TYPES = [
    SCAN_REMINDER,
    TREATMENT_UPDATE,
    TREATMENT_FOLLOWUP,
    SYSTEM_NOTIFICATION,
    PROMOTIONAL,
    PLANT_HEALTH_ALERT,
]

# Default notification messages
FOLLOWUP_TITLE = "Time for a Re-scan! 🌿"
FOLLOWUP_BODY = "It's been {weeks} weeks since your last scan of {plant_name}. Check on your plant's recovery progress!"
TREATMENT_STARTED_TITLE = "Treatment Plan Ready 💊"
TREATMENT_STARTED_BODY = "Your treatment plan for {plant_name} ({disease_name}) is ready. Start Week 1 today!"
