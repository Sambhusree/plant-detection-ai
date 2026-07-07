-- ============================================================
-- Performance Indexes for Plant Detection App
-- ============================================================

USE plant_detection;

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_is_active ON users(is_active);

-- User Preferences
CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);

-- Plants
CREATE INDEX idx_plants_common_name ON plants(common_name);
CREATE INDEX idx_plants_scientific_name ON plants(scientific_name);
CREATE INDEX idx_plants_category ON plants(category);
CREATE INDEX idx_plants_care_level ON plants(care_level);

-- Plant Diseases
CREATE INDEX idx_plant_diseases_plant_id ON plant_diseases(plant_id);
CREATE INDEX idx_plant_diseases_name ON plant_diseases(disease_name);
CREATE INDEX idx_plant_diseases_category ON plant_diseases(category);

-- User Plants
CREATE INDEX idx_user_plants_user_id ON user_plants(user_id);
CREATE INDEX idx_user_plants_plant_id ON user_plants(plant_id);

-- Scans
CREATE INDEX idx_scans_user_id ON scans(user_id);
CREATE INDEX idx_scans_user_plant_id ON scans(user_plant_id);
CREATE INDEX idx_scans_status ON scans(status);
CREATE INDEX idx_scans_created_at ON scans(created_at);
CREATE INDEX idx_scans_user_created ON scans(user_id, created_at DESC);

-- Scan Results
CREATE INDEX idx_scan_results_scan_id ON scan_results(scan_id);
CREATE INDEX idx_scan_results_plant_id ON scan_results(plant_id);
CREATE INDEX idx_scan_results_disease_id ON scan_results(disease_id);

-- Treatment Plans
CREATE INDEX idx_treatment_plans_scan_id ON treatment_plans(scan_id);

-- Treatment Steps
CREATE INDEX idx_treatment_steps_plan_id ON treatment_steps(treatment_plan_id);
CREATE INDEX idx_treatment_steps_week ON treatment_steps(week_number);

-- Notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(notification_type);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Admins
CREATE INDEX idx_admins_email ON admins(email);
