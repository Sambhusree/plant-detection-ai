"""
Error message constants.
"""

# Auth errors
AUTH_INVALID_CREDENTIALS = "Invalid email or password"
AUTH_USER_NOT_FOUND = "User not found"
AUTH_USER_INACTIVE = "User account is inactive"
AUTH_EMAIL_EXISTS = "Email already registered"
AUTH_USERNAME_EXISTS = "Username already taken"
AUTH_INVALID_TOKEN = "Invalid or expired token"
AUTH_TOKEN_EXPIRED = "Token has expired"
AUTH_REFRESH_TOKEN_INVALID = "Invalid refresh token"
AUTH_UNAUTHORIZED = "Authentication required"
AUTH_FORBIDDEN = "You don't have permission to access this resource"

# Scan errors
SCAN_IMAGE_REQUIRED = "Image is required for scanning"
SCAN_IMAGE_TOO_LARGE = "Image size exceeds maximum allowed size"
SCAN_IMAGE_INVALID = "Invalid image format. Supported: JPEG, PNG, WEBP"
SCAN_PROCESSING_FAILED = "Failed to process scan. Please try again"
SCAN_NOT_FOUND = "Scan not found"
SCAN_LIMIT_REACHED = "Daily scan limit reached"

# Plant errors
PLANT_NOT_FOUND = "Plant not found"
PLANT_ALREADY_SAVED = "This plant is already in your collection"

# Treatment errors
TREATMENT_NOT_FOUND = "Treatment plan not found"
TREATMENT_GENERATION_FAILED = "Failed to generate treatment plan"

# External service errors
PLANTID_API_ERROR = "Plant identification service is temporarily unavailable"
CLAUDE_API_ERROR = "AI treatment service is temporarily unavailable"
WEATHER_API_ERROR = "Weather service is temporarily unavailable"
GEOCODING_API_ERROR = "Geocoding service is temporarily unavailable"
CLOUDINARY_UPLOAD_ERROR = "Image upload failed"
FIREBASE_SEND_ERROR = "Push notification delivery failed"

# General errors
INTERNAL_ERROR = "An internal error occurred"
VALIDATION_ERROR = "Validation error"
RATE_LIMIT_ERROR = "Too many requests. Please try again later"
NOT_FOUND = "Resource not found"
