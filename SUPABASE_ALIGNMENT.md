# Supabase Schema Alignment

## Overview
The application has been aligned to match your Supabase database schema with INT4 primary keys.

## Database URL
- **Supabase Project**: https://pcudrrxqtafnxuwrjren.supabase.co

## Key Changes Made

### 1. Primary Key Types (String → INT4)
**Before**: All IDs were strings like `"1234567890-abcdefghi"`  
**After**: All IDs are integers (INT4) like `1, 2, 3...`

**Files Updated:**
- `/src/app/types/database.ts` - All interfaces now use `number` for IDs
- `/src/app/types/auth.ts` - User interface uses `number` for role-specific IDs
- `/src/app/utils/storage.ts` - Auto-increment counters for patient and vital IDs
- `/src/app/utils/authService.ts` - User IDs use number types
- `/src/app/utils/barangayData.ts` - Barangay IDs 1-5
- `/src/app/utils/staffData.ts` - Staff IDs 1-3
- `/src/app/utils/assessmentData.ts` - Assessment and diagnosis ID counters
- `/src/app/utils/scheduleData.ts` - NEW file for schedule management

### 2. Schema Compliance

#### **Barangays Table**
```sql
barangay_id int4 PRIMARY KEY
barangay_name varchar
health_center_address text
```
✅ Matches: `Barangay` interface with sample data (IDs 1-5)

#### **Staffs Table**
```sql
staff_id int4 PRIMARY KEY
staff_name varchar
role varchar
credentials text
```
✅ Matches: `Staff` interface with sample data (IDs 1-3)

#### **Patients Table**
```sql
patient_id int4 PRIMARY KEY
barangay_id int4 REFERENCES barangays
first_name varchar
last_name varchar
birth_date date
gender varchar
phone varchar(15)
```
✅ Matches: `Patient` interface
⚠️ **Note**: Email/password NOT in patients table - handled by Supabase Auth

#### **Vital_Signs Table**
```sql
vital_id int4 PRIMARY KEY
bp_systolic int4
bp_diastolic int4
heart_rate int4
temp numeric(4,1)
oxygen_sat int4
timestamp timestamp
input_mode varchar
```
✅ Matches: `VitalSigns` interface

#### **Doctors Table**
```sql
doctor_id int4 PRIMARY KEY
staff_id int4 REFERENCES staffs
specialization varchar
license_number varchar
```
✅ Matches: `Doctor` interface

#### **Schedules Table**
```sql
schedule_id int4 PRIMARY KEY
doctor_id int4 REFERENCES doctors
barangay_id int4 REFERENCES barangays
day_of_week varchar
start_time time
end_time time
```
✅ Matches: `Schedule` interface with sample data

#### **Assessments Table**
```sql
assessment_id int4 PRIMARY KEY
patient_id int4 REFERENCES patients
vital_id int4 NOT NULL REFERENCES vital_signs
schedule_id int4 NOT NULL REFERENCES schedules
reported_symptoms TEXT
ai_risk_score NUMERIC
ai_recommendation TEXT
timestamp TIMESTAMP
CONSTRAINT uq_assessment_vital UNIQUE (vital_id)
```
✅ Matches: `Assessment` interface
✅ **One-to-One enforced**: `vital_id` is UNIQUE (one assessment per vital signs record)
✅ **Required**: `schedule_id` is NOT NULL

#### **Diagnosis Table**
```sql
diag_id int4 PRIMARY KEY
assessment_id int4 REFERENCES assessments
doctor_id int4 REFERENCES doctors
prognosis text
treatment_plan text
validation_status varchar
timestamp timestamp
```
✅ Matches: `Diagnosis` interface
⚠️ Changed from `staff_id` to `doctor_id` per schema

#### **Feedbacks Table**
```sql
feedback_id int4 PRIMARY KEY
patient_id int4 REFERENCES patients
diag_id int4 REFERENCES diagnosis
rating int4
comments text
submission_date timestamp
```
✅ Matches: `Feedback` interface

### 3. ID Generation Strategy

**localStorage Simulation:**
- `patientIdCounter` - Auto-increment for patient_id (starts at 1)
- `vitalIdCounter` - Auto-increment for vital_id (starts at 1)
- `assessmentIdCounter` - Auto-increment for assessment_id (starts at 1)
- `diagnosisIdCounter` - Auto-increment for diag_id (starts at 1)

**Supabase Production:**
```sql
CREATE SEQUENCE patients_patient_id_seq;
ALTER TABLE patients ALTER COLUMN patient_id SET DEFAULT nextval('patients_patient_id_seq');
```

### 4. Data Relationships

**One-to-One:**
- ✅ Vital Signs ↔ Assessment (enforced by UNIQUE constraint on vital_id)

**One-to-Many:**
- ✅ Barangay → Patients
- ✅ Barangay → Schedules  
- ✅ Staff → Doctors (one staff can be one doctor)
- ✅ Doctor → Schedules
- ✅ Doctor → Diagnosis
- ✅ Patient → Assessments
- ✅ Schedule → Assessments (required)
- ✅ Assessment → Diagnosis (multiple diagnoses per assessment)
- ✅ Diagnosis → Feedback (multiple feedback entries)

### 5. Sample Data Available

**Barangays** (5):
1. Barangay San Jose
2. Barangay Santa Cruz
3. Barangay Poblacion
4. Barangay San Miguel
5. Barangay Del Pilar

**Staff** (3):
1. Dr. Maria Santos (Physician, MD FPCP)
2. Nurse John Cruz (RN, BSN)
3. Dr. Ana Reyes (General Practitioner, MD)

**Schedules** (3):
1. Dr. Santos at San Jose (Monday 8-12)
2. Dr. Santos at Santa Cruz (Tuesday 1-5)
3. Dr. Reyes at Poblacion (Wednesday 9-1)

### 6. Authentication Strategy

**Current (localStorage):**
- Email/password stored in PatientProfile for local testing
- User management in `authService.ts`

**Production (Supabase):**
- Use Supabase Auth for email/password
- Link `auth.users.id` to `patients.patient_id` via metadata
- Patients table stores only medical data, not credentials

## Migration Path

### Phase 1: Current State ✅
- localStorage with INT4-compliant types
- Sample data seeded
- All interfaces match schema

### Phase 2: Supabase Connection
```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://pcudrrxqtafnxuwrjren.supabase.co',
  'YOUR_ANON_KEY'
)
```

### Phase 3: Replace localStorage
- `registerPatient()` → `supabase.from('patients').insert()`
- `saveVitalSigns()` → `supabase.from('vital_signs').insert()`
- `saveAssessment()` → `supabase.from('assessments').insert()`
- `saveDiagnosis()` → `supabase.from('diagnosis').insert()`

### Phase 4: Real-time Features
```typescript
supabase
  .channel('vital_signs_changes')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'vital_signs'
  }, (payload) => {
    // Update UI with new vital signs
  })
  .subscribe()
```

## Breaking Changes from Previous Version

1. **All ID types changed from `string` to `number`**
   - Update any components passing IDs to functions
   - Type errors will show where updates needed

2. **Patient email/password moved out of Patient interface**
   - Now stored separately for Supabase Auth compatibility
   - PatientProfile extends Patient with UI fields

3. **Assessment now requires schedule_id**
   - Cannot create assessment without schedule reference
   - Default to schedule_id: 1 if not provided

4. **Diagnosis uses doctor_id instead of staff_id**
   - Only doctors can create diagnoses
   - Matches foreign key constraint

## Testing Checklist

- [x] Barangay selection shows integer IDs
- [x] Patient registration creates numeric patient_id
- [x] Vital signs saved with numeric vital_id
- [x] Assessment creation works with schedule_id
- [x] All foreign key relationships maintained
- [x] Type safety across all operations

## Next Steps

1. **Connect to Supabase**:
   - Install `@supabase/supabase-js`
   - Create Supabase client
   - Update environment variables

2. **Migrate Auth**:
   - Set up Supabase Auth
   - Link auth users to patients table
   - Remove local password storage

3. **Replace localStorage**:
   - Replace each `localStorage` call with Supabase query
   - Maintain same function signatures for compatibility

4. **Enable Real-time**:
   - Subscribe to vital signs updates
   - Live assessment notifications
   - Doctor-patient communication

## Documentation

- Schema mapping: `/SCHEMA_MAPPING.md`
- Database UI rules: `/DATABASE_UI_RULES.md`
- Update summary: `/DATABASE_UPDATE_SUMMARY.md`
- This file: `/SUPABASE_ALIGNMENT.md`
