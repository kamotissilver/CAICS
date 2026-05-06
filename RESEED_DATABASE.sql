-- Re-seed Database for Doctor Scheduling Feature
-- Run this in Supabase SQL Editor: https://pcudrrxqtafnxuwrjren.supabase.co

-- ============================================
-- STEP 1: Clear existing seed data
-- ============================================
-- (In reverse order due to foreign key constraints)

DELETE FROM schedules;
DELETE FROM doctors;
DELETE FROM staffs WHERE staff_id >= 1;
DELETE FROM barangays WHERE barangay_id >= 1;

-- Optional: Clear patient data (be careful!)
-- DELETE FROM assessments;
-- DELETE FROM vital_signs;
-- DELETE FROM patients;

-- ============================================
-- STEP 2: Verify data is cleared
-- ============================================

SELECT 'Remaining schedules: ' || COUNT(*) FROM schedules;
SELECT 'Remaining doctors: ' || COUNT(*) FROM doctors;
SELECT 'Remaining staffs: ' || COUNT(*) FROM staffs;
SELECT 'Remaining barangays: ' || COUNT(*) FROM barangays;

-- ============================================
-- INSTRUCTIONS
-- ============================================
-- After running this SQL:
-- 1. Refresh your web app
-- 2. The seedInitialData() function will run automatically
-- 3. Check tables are populated:
--    - barangays: 5 records
--    - staffs: 8 records
--    - doctors: 3 records
--    - schedules: 7 records
-- ============================================

-- ============================================
-- ALTERNATIVE: Manual seed (if auto-seed fails)
-- ============================================

-- Uncomment and run below if auto-seed doesn't work:

/*
-- Seed barangays
INSERT INTO barangays (barangay_name, health_center_address) VALUES
('Barangay San Jose', '123 Main St, San Jose'),
('Barangay Santa Cruz', '456 Health Ave, Santa Cruz'),
('Barangay Poblacion', '789 Center St, Poblacion'),
('Barangay San Miguel', '321 Community Rd, San Miguel'),
('Barangay Del Pilar', '654 Health Plaza, Del Pilar');

-- Seed staffs
INSERT INTO staffs (staff_name, role, credentials) VALUES
('Nurse John Cruz', 'Registered Nurse', 'RN, BSN'),
('Nurse Maria Lopez', 'Registered Nurse', 'RN'),
('Admin Staff', 'Administrative', 'Office Manager'),
('Pharmacist Jane Doe', 'Pharmacist', 'RPh'),
('Lab Tech Carlos', 'Laboratory Technician', 'RMT'),
('Dr. Maria Santos', 'Doctor', 'MD, Obstetrician-Gynecologist'),
('Dr. Pedro Reyes', 'Doctor', 'MD, Pediatrics'),
('Dr. Ana Cruz', 'Doctor', 'MD, Family Medicine');

-- Seed doctors (assuming staff_ids 6, 7, 8)
INSERT INTO doctors (staff_id, specialization, license_number) VALUES
(6, 'Obstetrician-Gynecologist', 'PRC-IM-123456'),
(7, 'Pediatrics', 'PRC-PED-654321'),
(8, 'Family Medicine', 'PRC-FM-789012');

-- Seed schedules (assuming doctor_ids 1, 2, 3)
INSERT INTO schedules (doctor_id, barangay_id, day_of_week, start_time, end_time) VALUES
-- Dr. Maria Santos (OB-GYN)
(1, 1, 'Monday', '09:00:00', '12:00:00'),
(1, 2, 'Wednesday', '13:00:00', '17:00:00'),
-- Dr. Pedro Reyes (Pediatrics)
(2, 1, 'Tuesday', '09:00:00', '12:00:00'),
(2, 3, 'Thursday', '14:00:00', '18:00:00'),
-- Dr. Ana Cruz (Family Medicine)
(3, 1, 'Wednesday', '13:00:00', '17:00:00'),
(3, 2, 'Friday', '09:00:00', '13:00:00'),
(3, 4, 'Monday', '14:00:00', '18:00:00');
*/

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all doctors with their staff names
SELECT
    d.doctor_id,
    s.staff_name,
    d.specialization,
    d.license_number
FROM doctors d
JOIN staffs s ON d.staff_id = s.staff_id
ORDER BY d.doctor_id;

-- Check all schedules with doctor and barangay info
SELECT
    sch.schedule_id,
    s.staff_name as doctor_name,
    d.specialization,
    b.barangay_name,
    sch.day_of_week,
    sch.start_time,
    sch.end_time
FROM schedules sch
JOIN doctors d ON sch.doctor_id = d.doctor_id
JOIN staffs s ON d.staff_id = s.staff_id
JOIN barangays b ON sch.barangay_id = b.barangay_id
ORDER BY b.barangay_id, sch.day_of_week, sch.start_time;
