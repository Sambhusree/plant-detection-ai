-- ============================================================
-- Plant Detection App — Full MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS plant_detection CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE plant_detection;

-- ── Users ────────────────────────────────────────────
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    fcm_token VARCHAR(500),
    latitude DOUBLE,
    longitude DOUBLE,
    city VARCHAR(100),
    region VARCHAR(100),
    country VARCHAR(100),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── User Preferences ────────────────────────────────
CREATE TABLE user_preferences (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE,
    plant_environment VARCHAR(20) COMMENT 'indoor or outdoor',
    has_pets BOOLEAN,
    has_children BOOLEAN,
    soil_type VARCHAR(50) COMMENT 'clay, sandy, loamy, peaty, chalky, silty',
    experience_level VARCHAR(20) COMMENT 'beginner, intermediate, expert',
    notification_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    preferences_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Plants (Master Table) ───────────────────────────
CREATE TABLE plants (
    id VARCHAR(36) PRIMARY KEY,
    common_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    family VARCHAR(100),
    genus VARCHAR(100),
    category VARCHAR(50) COMMENT 'flowering, succulent, tree, shrub, herb, fern, grass',
    description TEXT,
    care_level VARCHAR(20) COMMENT 'easy, moderate, hard',
    watering_frequency VARCHAR(50),
    sunlight_requirement VARCHAR(50),
    image_url TEXT,
    is_toxic_to_pets BOOLEAN NOT NULL DEFAULT FALSE,
    is_toxic_to_humans BOOLEAN NOT NULL DEFAULT FALSE,
    native_region VARCHAR(255),
    growth_rate VARCHAR(20),
    max_height_cm INT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Plant Diseases ──────────────────────────────────
CREATE TABLE plant_diseases (
    id VARCHAR(36) PRIMARY KEY,
    plant_id VARCHAR(36) NOT NULL,
    disease_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    category VARCHAR(50) COMMENT 'fungal, bacterial, viral, pest, nutrient_deficiency, environmental',
    description TEXT,
    symptoms TEXT,
    causes TEXT,
    prevention TEXT,
    severity_range VARCHAR(20) COMMENT 'mild, moderate, severe, critical',
    image_url TEXT,
    is_contagious BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── User Plants (Saved Plants) ──────────────────────
CREATE TABLE user_plants (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    plant_id VARCHAR(36),
    nickname VARCHAR(100),
    plant_name VARCHAR(255) NOT NULL,
    location VARCHAR(20) COMMENT 'indoor or outdoor',
    image_url TEXT,
    notes TEXT,
    health_status VARCHAR(20) NOT NULL DEFAULT 'healthy' COMMENT 'healthy, warning, critical',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Scans ───────────────────────────────────────────
CREATE TABLE scans (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    user_plant_id VARCHAR(36),
    image_url TEXT NOT NULL,
    image_public_id VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT 'pending, processing, completed, failed',
    latitude DOUBLE,
    longitude DOUBLE,
    city VARCHAR(100),
    region VARCHAR(100),
    temperature DOUBLE,
    humidity DOUBLE,
    season VARCHAR(20),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user_plant_id) REFERENCES user_plants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Scan Results ────────────────────────────────────
CREATE TABLE scan_results (
    id VARCHAR(36) PRIMARY KEY,
    scan_id VARCHAR(36) NOT NULL UNIQUE,
    plant_id VARCHAR(36),
    disease_id VARCHAR(36),
    identified_plant_name VARCHAR(255),
    identified_scientific_name VARCHAR(255),
    plant_confidence DOUBLE,
    is_healthy BOOLEAN NOT NULL DEFAULT TRUE,
    disease_name VARCHAR(255),
    disease_confidence DOUBLE,
    disease_severity VARCHAR(20) COMMENT 'mild, moderate, severe, critical',
    disease_cause TEXT,
    disease_description TEXT,
    raw_api_response TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE,
    FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE SET NULL,
    FOREIGN KEY (disease_id) REFERENCES plant_diseases(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Treatment Plans ─────────────────────────────────
CREATE TABLE treatment_plans (
    id VARCHAR(36) PRIMARY KEY,
    scan_id VARCHAR(36) NOT NULL UNIQUE,
    plant_name VARCHAR(255) NOT NULL,
    disease_name VARCHAR(255) NOT NULL,
    severity VARCHAR(20),
    overview TEXT,
    total_duration_weeks INT,
    environmental_adjustments TEXT,
    signs_of_recovery TEXT,
    escalation_triggers TEXT,
    additional_notes TEXT,
    raw_ai_response TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Treatment Steps ─────────────────────────────────
CREATE TABLE treatment_steps (
    id VARCHAR(36) PRIMARY KEY,
    treatment_plan_id VARCHAR(36) NOT NULL,
    week_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    dosage VARCHAR(255),
    frequency VARCHAR(100),
    application_method VARCHAR(255),
    timing VARCHAR(100) COMMENT 'morning, evening, any',
    priority VARCHAR(20) DEFAULT 'medium' COMMENT 'high, medium, low',
    order_index INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (treatment_plan_id) REFERENCES treatment_plans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Notifications ───────────────────────────────────
CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL COMMENT 'scan_reminder, treatment_update, system, promotional',
    reference_id VARCHAR(36),
    reference_type VARCHAR(50),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    is_sent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Admins ──────────────────────────────────────────
CREATE TABLE admins (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'admin' COMMENT 'admin, super_admin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
