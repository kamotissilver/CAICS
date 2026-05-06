# Database Schema UI Rules

## Purpose
This document ensures the interface accurately reflects the enforced data relationships and constraints at the database level.

## Key Structural Rules

### 1. Vital Signs ↔ Assessment (One-to-One)
**Rule**: Each assessment must have exactly one set of vital signs, and each vital signs record belongs to only one assessment.

**UI Implementation**:
- ✅ Vital Signs embedded within Assessment flow
- ✅ Mandatory step before completing assessment
- ✅ No option to reuse or select existing vitals
- ✅ Vital Signs treated as required sub-section of Assessment

### 2. Patient ↔ Assessment (One-to-Many)
**Rule**: A patient can have multiple assessments over time.

**UI Implementation**:
- ✅ Patient Profile shows assessment timeline
- ✅ "New Assessment" initiated from selected patient
- ✅ Assessment screens display patient context

### 3. Schedule ↔ Assessment (One-to-Many)
**Rule**: One schedule slot can accommodate multiple patient assessments.

**UI Implementation**:
- ✅ Schedule shows list of assessments
- ✅ When creating assessment, select one schedule
- ✅ Multiple patients can be assessed under same schedule

### 4. Assessment ↔ Diagnosis (One-to-Many)
**Rule**: A single assessment may result in multiple diagnoses.

**UI Implementation**:
- ✅ Allow adding multiple diagnosis entries per assessment
- ✅ Each diagnosis has own prognosis/treatment plan
- ✅ Diagnoses visually grouped under parent assessment

### 5. Doctor ↔ Diagnosis (One-to-Many)
**Rule**: A doctor can issue many diagnoses across different assessments.

**UI Implementation**:
- ✅ Diagnosis shows performing doctor
- ✅ Doctor dashboard shows diagnosis history
- ✅ Clear doctor attribution on each diagnosis

### 6. Diagnosis ↔ Feedback (One-to-Many)
**Rule**: Patients may submit multiple feedback entries per diagnosis.

**UI Implementation**:
- ✅ Feedback is repeatable
- ✅ Diagnosis detail shows list of feedback records
- ✅ No "only one feedback" limitation

### 7. Staff ↔ Doctor (One-to-Many)
**Rule**: Doctor records are role-specific extensions of staff records.

**UI Implementation**:
- ✅ Linked but visually separated
- ✅ Doctor profile references staff identity
- ✅ Role-specific info shown (specialization, license)

## Recommended UI Flow

```
1. Select Patient
   ↓
2. Start New Assessment
   ↓
3. Enter Vital Signs (mandatory, embedded)
   ↓
4. Confirm Schedule (optional)
   ↓
5. Submit Assessment (creates vital_signs + assessment records)
   ↓
6. Add Diagnosis (repeatable)
   ↓
7. Doctor Validation
   ↓
8. Patient Feedback (repeatable)
```

## Design Validation Checklist

- [x] Vital Signs are not reusable
- [x] Assessment cannot be completed without Vital Signs
- [x] Multiple Diagnoses supported per Assessment
- [x] Schedules support multiple Assessments
- [x] Feedback supports multiple entries
- [x] Clear parent-child visual relationships (Patient → Assessment → Diagnosis)

## Visual Hierarchy

```
Patient Profile
└── Assessments (list)
    ├── Assessment 1
    │   ├── Vital Signs (embedded, one-to-one)
    │   ├── Schedule Info
    │   ├── Reported Symptoms
    │   └── Diagnoses (list)
    │       ├── Diagnosis 1
    │       │   ├── Doctor Info
    │       │   ├── Prognosis
    │       │   ├── Treatment Plan
    │       │   └── Feedback (list)
    │       └── Diagnosis 2
    │           └── ...
    └── Assessment 2
        └── ...
```

## Data Entry Constraints Enforced by UI

1. **Cannot create Vital Signs without Assessment context**
2. **Cannot create Diagnosis without Assessment**
3. **Cannot create Feedback without Diagnosis**
4. **Assessment form includes mandatory Vital Signs step**
5. **Doctor can add multiple Diagnoses to single Assessment**
6. **Patient can add multiple Feedback entries to single Diagnosis**

## Component Architecture

### Patient Dashboard
- View Assessment History
- Initiate New Assessment

### Assessment Creation Flow (Multi-Step)
1. Patient Selection (if not already selected)
2. Vital Signs Entry (mandatory, embedded)
3. Symptom Description
4. Schedule Selection (optional)
5. Submit → Creates both vital_signs and assessment records

### Doctor Dashboard
- View Patients with Pending Assessments
- Select Assessment to Review
- Add/Edit Diagnoses (can add multiple)
- View Diagnosis History

### BHW Dashboard
- View Patient Assessments (read-only)
- Cannot modify Diagnoses
- Can capture Vital Signs for new Assessment

## Database Consistency Notes

- Vital Signs and Assessment must be created together (transaction)
- Assessment ID required before Diagnosis creation
- Diagnosis ID required before Feedback creation
- Schedule ID is optional on Assessment
- Doctor ID on Diagnosis comes from logged-in doctor user
