-- Configure auto-timestamps for all tables in Supabase
-- Run this SQL in your Supabase SQL Editor: https://pcudrrxqtafnxuwrjren.supabase.co

-- ============================================
-- AUTO-GENERATE TIMESTAMPS ON INSERT
-- ============================================

-- vital_signs table - auto timestamp when created
ALTER TABLE vital_signs
ALTER COLUMN timestamp SET DEFAULT NOW();

-- assessments table - auto timestamp when created
ALTER TABLE assessments
ALTER COLUMN timestamp SET DEFAULT NOW();

-- diagnosis table - auto timestamp when created
ALTER TABLE diagnosis
ALTER COLUMN timestamp SET DEFAULT NOW();

-- feedbacks table - auto timestamp when created
ALTER TABLE feedbacks
ALTER COLUMN submission_date SET DEFAULT NOW();

-- ============================================
-- VERIFY CONFIGURATION
-- ============================================

-- Check that defaults are set correctly
SELECT
    table_name,
    column_name,
    column_default
FROM information_schema.columns
WHERE table_name IN ('vital_signs', 'assessments', 'diagnosis', 'feedbacks')
  AND column_name IN ('timestamp', 'submission_date')
ORDER BY table_name, column_name;

-- ============================================
-- INSTRUCTIONS
-- ============================================
-- 1. Go to https://pcudrrxqtafnxuwrjren.supabase.co
-- 2. Navigate to SQL Editor
-- 3. Copy and paste this entire file
-- 4. Click "Run" or press Ctrl+Enter
-- 5. You should see 4 successful ALTER TABLE commands
-- 6. The SELECT query will show the new default values (should be "now()")
-- ============================================
