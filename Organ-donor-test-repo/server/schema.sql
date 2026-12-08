-- 1. Recipients Table
CREATE TABLE IF NOT EXISTS recipients (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    organ_needed VARCHAR(50) NOT NULL,
    urgency INT CHECK (urgency BETWEEN 1 AND 10),
    waitlist_months INT NOT NULL DEFAULT 0,
    hospital VARCHAR(200) NOT NULL,
    location VARCHAR(150) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    hla_a VARCHAR(30),
    hla_b VARCHAR(30),
    hla_dr VARCHAR(30),
    status VARCHAR(50) NOT NULL DEFAULT 'Waiting',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Donors Table
CREATE TABLE IF NOT EXISTS donors (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    organs_pledged TEXT[] NOT NULL,
    hla_a VARCHAR(30),
    hla_b VARCHAR(30),
    hla_dr VARCHAR(30),
    location VARCHAR(200) NOT NULL,
    distance_km INT,
    procurement_status VARCHAR(150),
    organ_size_match_pct INT DEFAULT 0,
    crossmatch_result VARCHAR(30) DEFAULT 'Negative',
    donor_consent_verified BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(20) PRIMARY KEY,
    timestamp_label VARCHAR(20) NOT NULL,
    action VARCHAR(60) NOT NULL,
    actor VARCHAR(120) NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Dummy Recipients
INSERT INTO recipients (
    id, name, age, gender, blood_group, organ_needed, urgency, waitlist_months,
    hospital, location, latitude, longitude, hla_a, hla_b, hla_dr, status, notes
) VALUES
(
    'REC-2026-081', 'Aarav Sharma', 42, 'Male', 'A+', 'Kidney', 9, 34,
    'AIIMS New Delhi, Nephrology Ward 4B', 'New Delhi, Delhi', 28.5672, 77.2100,
    '02, 24', '07, 35', '04, 15', 'Waiting',
    'Dialysis dependent (3x/week). PRA 18%. High urgency priority.'
),
(
    'REC-2026-104', 'Pooja Kulkarni', 48, 'Female', 'O+', 'Liver', 8, 18,
    'KEM Hospital & Research Centre', 'Pune, Maharashtra', 18.5204, 73.8567,
    '01, 03', '08, 44', '03, 07', 'Waiting',
    'MELD score 28. End-stage hepatic failure.'
),
(
    'REC-2026-119', 'Dr. Rajesh Iyer', 38, 'Male', 'B+', 'Heart', 10, 9,
    'Apollo Hospitals, Greams Road', 'Chennai, Tamil Nadu', 13.0604, 80.2496,
    '11, 29', '15, 51', '11, 13', 'Critical Priority',
    'BiVAD dependent, Status 1A candidate under NOTTO registry.'
),
(
    'REC-2026-135', 'Sunita Verma', 52, 'Female', 'AB+', 'Kidney', 7, 22,
    'Medanta - The Medicity', 'Gurugram, Haryana', 28.4595, 77.0266,
    '02, 11', '35, 40', '01, 04', 'Waiting',
    'Chronic glomerulonephritis, universal recipient.'
)
ON CONFLICT (id) DO NOTHING;

-- Insert Dummy Donors
INSERT INTO donors (
    id, name, age, gender, blood_group, organs_pledged, hla_a, hla_b, hla_dr,
    location, distance_km, procurement_status, organ_size_match_pct, crossmatch_result, donor_consent_verified
) VALUES
(
    'DON-9041', 'Rohan Deshmukh (Deceased Donor Pledge)', 39, 'Male', 'A+',
    ARRAY['Kidney', 'Liver', 'Cornea'], '02, 24', '07, 44', '04, 15',
    'Fortis Memorial Research Institute, Gurugram', 32,
    'Available (Cold Ischemia Time: 3.2 hrs remaining)', 2, 'Negative', TRUE
),
(
    'DON-9055', 'Ananya Mukherjee (Deceased Pledge)', 44, 'Female', 'O+',
    ARRAY['Kidney', 'Liver', 'Pancreas'], '02, 03', '07, 35', '04, 07',
    'Ruby Hall Clinic, Pune', 45,
    'Available (Cold Ischemia Time: 7.5 hrs remaining)', -4, 'Negative', TRUE
),
(
    'DON-9082', 'Vikram Malhotra', 35, 'Male', 'O+',
    ARRAY['Kidney', 'Liver', 'Heart'], '01, 03', '08, 44', '03, 07',
    'Sir Ganga Ram Hospital, New Delhi', 14,
    'Available (Cold Ischemia Time: 11 hrs remaining)', 1, 'Negative', TRUE
),
(
    'DON-9099', 'Kavita Nair (Live Pledge)', 51, 'Female', 'B+',
    ARRAY['Heart', 'Kidney'], '11, 29', '15, 18', '11, 13',
    'MIOT International, Chennai', 18,
    'Under evaluation', -3, 'Negative', TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Insert Dummy Audit Logs
INSERT INTO audit_logs (id, timestamp_label, action, actor, details) VALUES
(
    'LOG-1029', '10:48 AM', 'MATCH_REVIEWED',
    'Dr. K. Aris (Transplant Coordinator)',
    'Approved provisional crossmatch for REC-2026-081 with DON-9041 (Kidney)'
),
(
    'LOG-1028', '09:30 AM', 'PRIORITY_REFRESH',
    'System ML Daemon',
    'Recalculated national waitlist priority scores (3 active recipients)'
)
ON CONFLICT (id) DO NOTHING;
