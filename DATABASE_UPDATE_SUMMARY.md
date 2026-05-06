# Database Schema Update Summary

## Overview
The application interfaces have been updated to reflect the new Supabase database schema with a comprehensive medical checkup workflow that includes barangay tracking, staff management, AI assessments, diagnoses, and patient feedback.

## What Changed

### 1. New TypeScript Interfaces (`/src/app/types/database.ts`)

Created complete type definitions matching your Supabase schema:

- **Barangay** - Health center location data
- **Staff** - Healthcare workers with roles and credentials
- **Patient** - Enhanced patient information with barangay reference
- **VitalSigns** - Vital signs with staff tracking and input mode (Manual/Auto)
- **Assessment** - AI-powered risk assessment with symptoms
- **Diagnosis** - Staff-validated medical diagnosis with treatment plans
- **Feedback** - Patient feedback on diagnoses

### 2. Updated Components

#### Registration Form (`/src/app/components/RegistrationForm.tsx`)
- ✅ Added **Barangay selection** dropdown
- ✅ Uses sample barangay data from `/src/app/utils/barangayData.ts`
- ✅ Stores `barangayId` with patient profile

#### Manual Vitals Input (`/src/app/components/ManualVitalsInput.tsx`)
- ✅ Added **Staff selection** dropdown ("Recorded By" field)
- ✅ Uses staff data from `/src/app/utils/staffData.ts`
- ✅ Tracks who recorded the vital signs
- ✅ Supports input mode distinction (Manual/Auto)

#### Patient Profile (`/src/app/App.tsx`)
- ✅ Displays barangay name in profile section
- ✅ Shows barangay health center address

### 3. New Utility Files

#### `/src/app/utils/barangayData.ts`
- Sample data: 5 Philippine barangays with health centers
- Functions: `getBarangays()`, `getBarangayById()`

#### `/src/app/utils/staffData.ts`
- Sample data: 3 healthcare workers (physician, nurse, GP)
- Functions: `getStaff()`, `getStaffById()`, `getCurrentStaff()`, `setCurrentStaff()`

#### `/src/app/utils/assessmentData.ts`
- `calculateRiskScore()` - AI risk scoring algorithm (0-100 scale)
- `saveAssessment()` - Store AI analysis results
- `saveDiagnosis()` - Store staff-validated diagnoses
- Assessment and diagnosis management functions

### 4. New UI Components

#### `AssessmentCard.tsx`
- Displays AI risk assessment with visual risk meter
- Shows risk level badge (Low/Moderate/High)
- Displays reported symptoms and AI recommendations

#### `DiagnosisCard.tsx`
- Shows staff diagnosis information
- Displays prognosis and treatment plan
- Shows validation status (Pending/Validated/Modified)
- Includes staff credentials

### 5. Updated Storage Layer (`/src/app/utils/storage.ts`)

- ✅ Updated `PatientProfile` interface to include `barangayId`
- ✅ Updated `VitalSignsRecord` to include `staffId` and changed `source` to match input_mode enum
- ✅ Modified `saveVitalSigns()` to accept staff ID parameter
- ✅ Changed input mode from 'manual'/'hardware' to 'Manual'/'Auto' to match schema
- ✅ Exported all database types for use throughout the app

## Database Schema Alignment

### Table: `patients`
```sql
patient_id UUID (mapped from app's 'id')
barangay_id UUID ✅ NEW - selected during registration
first_name TEXT (extracted from 'fullName')
last_name TEXT (extracted from 'fullName')
birth_date DATE (from 'dateOfBirth')
gender TEXT (Male/Female/Other)
phone TEXT
```

### Table: `vital_signs`
```sql
vital_id UUID (mapped from app's 'id')
patient_id UUID
staff_id UUID ✅ NEW - selected in manual input
bp_systolic INTEGER (from 'systolic')
bp_diastolic INTEGER (from 'diastolic')
heart_rate INTEGER (from 'heartRate')
temp DECIMAL(4,2) (from 'temperature')
oxygen_sat INTEGER (from 'spo2')
input_mode TEXT ✅ UPDATED - 'Manual' or 'Auto'
timestamp TIMESTAMP
```

### Table: `assessments`
```sql
assessment_id UUID
patient_id UUID
vital_id UUID
reported_symptoms TEXT (from chiefComplaint + otherSymptoms)
ai_risk_score DECIMAL(5,2) ✅ NEW - calculated by AI
ai_recommendation TEXT ✅ NEW - AI-generated advice
timestamp TIMESTAMP
```

### Table: `diagnoses`
```sql
diag_id UUID
assessment_id UUID
staff_id UUID
prognosis TEXT ✅ NEW
treatment_plan TEXT ✅ NEW
validation_status TEXT ✅ NEW (Pending/Validated/Modified)
timestamp TIMESTAMP
```

## Sample Data Included

### Barangays (5 locations)
1. Barangay San Jose
2. Barangay Santa Cruz
3. Barangay Poblacion
4. Barangay San Miguel
5. Barangay Del Pilar

### Staff (3 healthcare workers)
1. Dr. Maria Santos - Physician (MD, FPCP)
2. Nurse John Cruz - Registered Nurse (RN, BSN)
3. Dr. Ana Reyes - General Practitioner (MD)

## How to Use the Updated Interface

### Patient Registration
1. Fill out patient information
2. **Select barangay** from dropdown (new field)
3. Complete registration

### Recording Vital Signs
1. Click "Add Vitals" button
2. Enter vital signs measurements
3. Enter chief complaint and other symptoms
4. **Select staff member** who recorded the vitals (new field)
5. Save - automatically stored with input_mode = 'Manual'

### Automatic Hardware Recording
- When "Connect Pi" is enabled, vitals are automatically recorded with input_mode = 'Auto'
- No staff assignment needed for auto mode

### View Patient Profile
- Profile now shows **Barangay** information
- All patient details displayed including health center location

## Migration Path to Supabase

All code is ready for Supabase migration:

1. **Current State**: Using localStorage with schema-compliant interfaces
2. **Next Step**: Create Supabase client and replace localStorage calls
3. **Database Tables**: Already match the provided SQL schema
4. **Type Safety**: Full TypeScript coverage for all database operations

## Files Reference

### Core Types
- `/src/app/types/database.ts` - All database type definitions

### Utilities
- `/src/app/utils/storage.ts` - Patient & vital signs storage
- `/src/app/utils/barangayData.ts` - Barangay management
- `/src/app/utils/staffData.ts` - Staff management
- `/src/app/utils/assessmentData.ts` - AI assessment & diagnosis

### Components
- `/src/app/components/RegistrationForm.tsx` - Updated with barangay field
- `/src/app/components/ManualVitalsInput.tsx` - Updated with staff field
- `/src/app/components/AssessmentCard.tsx` - Display AI assessments
- `/src/app/components/DiagnosisCard.tsx` - Display medical diagnoses
- `/src/app/App.tsx` - Main app with profile updates

### Documentation
- `/SCHEMA_MAPPING.md` - Detailed schema mapping documentation
- `/DATABASE_UPDATE_SUMMARY.md` - This file

## Testing Checklist

- ✅ Patient registration with barangay selection
- ✅ Manual vital signs input with staff assignment
- ✅ Automatic vital signs recording (hardware mode)
- ✅ Profile display shows barangay information
- ✅ Data stored with proper field names matching schema
- ✅ Type safety across all database operations
- ✅ Sample data loads correctly

## Notes

- All UUIDs currently use timestamp-based generation
- Supabase will use `gen_random_uuid()` in production
- Input mode changed from 'manual'/'hardware' to 'Manual'/'Auto'
- Chief complaint and symptoms now map to assessment table
- Ready for Supabase Edge Functions for AI recommendations
