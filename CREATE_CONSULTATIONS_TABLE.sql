-- Create doctor_consultations table
-- Run this in Supabase SQL Editor: https://pcudrrxqtafnxuwrjren.supabase.co

-- ============================================
-- CREATE doctor_consultations TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS doctor_consultations (
    consultation_id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL REFERENCES assessments(assessment_id),
    doctor_id INTEGER NOT NULL REFERENCES doctors(doctor_id),
    schedule_id INTEGER NOT NULL REFERENCES schedules(schedule_id),
    status VARCHAR(50) DEFAULT 'Pending',
    requested_at TIMESTAMP DEFAULT NOW(),
    reviewed_at TIMESTAMP,
    completed_at TIMESTAMP,
    notes TEXT
);

-- Add indexes for performance
CREATE INDEX idx_consultations_doctor ON doctor_consultations(doctor_id, status);
CREATE INDEX idx_consultations_assessment ON doctor_consultations(assessment_id);
CREATE INDEX idx_consultations_status ON doctor_consultations(status);

-- Add constraint to prevent duplicate consultation requests
ALTER TABLE doctor_consultations
ADD CONSTRAINT unique_assessment_consultation
UNIQUE (assessment_id);

-- ============================================
-- VERIFICATION
-- ============================================

-- Check table structure
\d doctor_consultations

-- Check if table exists
SELECT
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'doctor_consultations'
ORDER BY ordinal_position;

-- ============================================
-- SAMPLE QUERY: Doctor's Patient Queue
-- ============================================

-- Example: Get all patients for doctor_id = 1
SELECT
    dc.consultation_id,
    dc.status,
    a.assessment_id,
    p.first_name,
    p.last_name,
    p.phone,
    a.ai_risk_score,
    a.ai_recommendation,
    a.reported_symptoms,
    a.timestamp AS assessment_time,
    dc.requested_at,
    s.day_of_week,
    s.start_time,
    s.end_time,
    b.barangay_name,
    v.bp_systolic,
    v.bp_diastolic,
    v.heart_rate,
    v.temp,
    v.oxygen_sat
FROM doctor_consultations dc
JOIN assessments a ON a.assessment_id = dc.assessment_id
JOIN patients p ON p.patient_id = a.patient_id
JOIN schedules s ON s.schedule_id = dc.schedule_id
JOIN barangays b ON b.barangay_id = s.barangay_id
LEFT JOIN vital_signs v ON v.vital_id = a.vital_id
WHERE dc.doctor_id = 1
ORDER BY
    CASE dc.status
        WHEN 'In Review' THEN 1
        WHEN 'Pending' THEN 2
        WHEN 'Completed' THEN 3
    END,
    a.ai_risk_score DESC,
    dc.requested_at ASC;

-- ============================================
-- STATUS WORKFLOW
-- ============================================

-- Status transitions:
-- 1. 'Pending' (default when patient selects schedule)
-- 2. 'In Review' (when doctor starts reviewing)
-- 3. 'Completed' (when doctor finishes diagnosis)

-- Example status updates:

-- Start reviewing:
-- UPDATE doctor_consultations
-- SET status = 'In Review', reviewed_at = NOW()
-- WHERE consultation_id = 1;

-- Complete consultation:
-- UPDATE doctor_consultations
-- SET status = 'Completed', completed_at = NOW()
-- WHERE consultation_id = 1;
