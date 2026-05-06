# Database Schema Mapping

This document describes how the application interfaces map to the Supabase database schema.

## Database Schema Overview

### Tables

1. **barangays** - Health center locations
2. **staff** - Healthcare workers
3. **patients** - Patient information
4. **vital_signs** - Vital sign measurements
5. **assessments** - AI-powered risk assessments
6. **diagnoses** - Staff-validated diagnoses
7. **feedback** - Patient feedback on diagnoses

## TypeScript Interfaces

All database types are defined in `/src/app/types/database.ts`:

```typescript
// Core database types
- Barangay
- Staff
- Patient
- VitalSigns
- Assessment
- Diagnosis
- Feedback

// View models with relationships
- PatientProfile (Patient + Barangay)
- VitalSignsWithContext (VitalSigns + Patient + Staff + Assessment)
- AssessmentWithDetails (Assessment + VitalSigns + Patient + Diagnosis)
- DiagnosisWithContext (Diagnosis + Assessment + Staff + Feedback)
```

## Field Mapping

### Patient Registration Form → `patients` table

| Form Field | Database Column | Type | Notes |
|------------|----------------|------|-------|
| fullName | first_name + last_name | text | Split on registration |
| email | email (custom field) | text | For authentication |
| password | password (custom field) | text | Hashed in production |
| phone | phone | text | |
| dateOfBirth | birth_date | date | |
| gender | gender | enum | Male/Female/Other |
| barangayId | barangay_id | uuid | References barangays |
| height | height (custom) | text | In cm |
| weight | weight (custom) | text | In kg |
| bloodGroup | blood_group (custom) | text | Optional |
| emergencyContact | emergency_contact (custom) | text | Optional |

### Vital Signs Input → `vital_signs` table

| Form Field | Database Column | Type | Notes |
|------------|----------------|------|-------|
| heartRate | heart_rate | integer | BPM |
| spo2 | oxygen_sat | integer | Percentage |
| temperature | temp | decimal(4,2) | Celsius |
| systolic | bp_systolic | integer | mmHg |
| diastolic | bp_diastolic | integer | mmHg |
| staffId | staff_id | uuid | References staff |
| source | input_mode | enum | Manual/Auto |
| chiefComplaint | (stored in assessments) | text | Moved to assessments.reported_symptoms |
| otherSymptoms | (stored in assessments) | text | Appended to reported_symptoms |

### AI Recommendations → `assessments` table

| Field | Database Column | Type | Notes |
|-------|----------------|------|-------|
| vitalId | vital_id | uuid | References vital_signs |
| patientId | patient_id | uuid | References patients |
| symptoms | reported_symptoms | text | Chief complaint + other symptoms |
| riskScore | ai_risk_score | decimal(5,2) | 0-100 scale |
| recommendation | ai_recommendation | text | AI-generated advice |

## Data Flow

### 1. Patient Registration
```
RegistrationForm → registerPatient() → localStorage → patients table
```

### 2. Vital Signs Recording (Manual)
```
ManualVitalsInput → handleManualInput() → saveVitalSigns() → vital_signs table
                                       → saveAssessment() → assessments table
```

### 3. Vital Signs Recording (Auto from Raspberry Pi)
```
Hardware Sensors → Auto polling → saveVitalSigns() → vital_signs table
                              → calculateRiskScore() → assessments table
```

### 4. Staff Diagnosis
```
AI Assessment → Staff Review → saveDiagnosis() → diagnoses table
```

### 5. Patient Feedback
```
Diagnosis → Patient Rating → saveFeedback() → feedback table
```

## Current Implementation Status

### ✅ Implemented
- TypeScript interfaces matching database schema
- Barangay selection in registration
- Staff assignment in vital signs input
- Input mode tracking (Manual/Auto)
- Assessment data structure
- Diagnosis data structure
- Feedback data structure

### 🔄 Using LocalStorage (Migration to Supabase Pending)
- All CRUD operations currently use localStorage
- Supabase connection established (project: tbbqpwhwvcwhkjqevfle)
- Ready for migration to Supabase tables

### 📋 Next Steps for Full Supabase Integration
1. Create Supabase client utilities
2. Implement database CRUD operations
3. Replace localStorage calls with Supabase queries
4. Add real-time subscriptions for live vital sign updates
5. Implement AI recommendations using Edge Functions
6. Add staff dashboard for diagnosis validation

## Sample Data

The application includes sample data for development:

- **Barangays**: 5 sample barangays in `/src/app/utils/barangayData.ts`
- **Staff**: 3 sample healthcare workers in `/src/app/utils/staffData.ts`

## Notes

- All UUIDs are currently generated using timestamp + random string
- In production, use Supabase's `gen_random_uuid()` function
- Patient authentication uses custom email/password fields
- Consider migrating to Supabase Auth for production
- AI risk scoring algorithm is in `/src/app/utils/assessmentData.ts`
