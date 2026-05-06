# Patient Consultation Tab Feature

## Overview

Replaced the **System** tab with a new **Consultation** tab that shows patients their scheduled consultations, status updates, and doctor diagnoses.

## Changes Made

### 1. Bottom Navigation Update

**Before:**
```
Home | Vitals | Trends | System | Profile
```

**After:**
```
Home | Vitals | Trends | Consultation | Profile
```

**File:** `/src/app/components/BottomNavigation.tsx`
- Changed tab ID: `architecture` → `consultations`
- Changed icon: `Layers` → `Calendar`
- Changed label: `System` → `Consultation`

### 2. New Component: PatientConsultations

**File:** `/src/app/components/PatientConsultations.tsx`

Shows all consultations for the current patient with:

#### Consultation Card Display

**Each consultation shows:**

1. **Doctor Information**
   - Doctor name
   - Specialization (e.g., Pediatrics, OB-GYN)

2. **Status Badge**
   - ⏳ **Pending** - Waiting for doctor review
   - 👨‍⚕️ **In Review** - Doctor is reviewing
   - ✅ **Completed** - Diagnosis provided

3. **Schedule Details**
   - Day of week
   - Time slot (start - end)
   - Barangay location

4. **AI Health Assessment**
   - Risk score badge (High/Moderate/Low)
   - Reported symptoms
   - AI recommendation

5. **Doctor's Diagnosis** (if completed)
   - Prognosis
   - Treatment plan
   - Validation status
   - Date diagnosed

#### Empty State

When no consultations exist:
- Shows calendar icon
- Message: "No Consultations Yet"
- Instructions to schedule from Home tab

### 3. Integration Flow

```
1. Patient completes assessment (Home tab)
   ↓
2. Patient clicks doctor schedule (Home tab)
   ↓
3. Consultation created in database
   ✓ Status: "Pending"
   ✓ Linked to assessment
   ✓ Linked to doctor & schedule
   ↓
4. Patient views in Consultation tab
   ↓
5. Doctor reviews (Doctor Dashboard)
   ✓ Status: "In Review"
   ↓
6. Doctor completes diagnosis
   ✓ Status: "Completed"
   ✓ Diagnosis visible to patient
   ↓
7. Patient sees diagnosis in Consultation tab
```

## Database Query

The component fetches consultations with a complex join:

```sql
SELECT
  dc.consultation_id,
  dc.status,
  dc.requested_at,
  a.ai_risk_score,
  a.ai_recommendation,
  a.reported_symptoms,
  s.staff_name as doctor_name,
  d.specialization,
  sch.day_of_week,
  sch.start_time,
  sch.end_time,
  b.barangay_name,
  diag.prognosis,
  diag.treatment_plan
FROM doctor_consultations dc
JOIN assessments a ON a.assessment_id = dc.assessment_id
JOIN doctors d ON d.doctor_id = dc.doctor_id
JOIN staffs s ON s.staff_id = d.staff_id
JOIN schedules sch ON sch.schedule_id = dc.schedule_id
JOIN barangays b ON b.barangay_id = sch.barangay_id
LEFT JOIN diagnosis diag ON diag.assessment_id = dc.assessment_id
WHERE a.patient_id = ?
ORDER BY dc.requested_at DESC
```

## User Experience

### Patient Workflow

1. **After Scheduling Consultation:**
   - Toast notification: "Consultation requested! Check the Consultation tab to view status."
   - Patient navigates to Consultation tab (bottom nav)

2. **Viewing Consultations:**
   - See all consultations sorted by most recent
   - Each card shows comprehensive information
   - Status updates visible in real-time

3. **Waiting for Doctor:**
   - "Pending" status shows yellow badge
   - Message: "Your consultation request is pending. The doctor will review your case soon."

4. **Doctor Reviewing:**
   - "In Review" status shows blue badge
   - Message: "The doctor is currently reviewing your case."

5. **Diagnosis Received:**
   - "Completed" status shows green badge
   - Green section appears with full diagnosis:
     - Prognosis
     - Treatment plan
     - Validation status
     - Date

### Visual Design

**Status Color Coding:**
- 🟨 **Yellow** - Pending (waiting)
- 🟦 **Blue** - In Review (active)
- 🟩 **Green** - Completed (done)

**Risk Score Badges:**
- 🔴 **Red** - High Risk (60-100)
- 🟡 **Yellow** - Moderate Risk (30-59)
- 🟢 **Green** - Low Risk (0-29)

**Card Sections:**
- **Header** - Doctor info + status
- **Blue section** - Schedule details
- **Purple section** - AI assessment
- **Green section** - Diagnosis (if available)

## Files Modified

1. `/src/app/components/BottomNavigation.tsx`
   - Updated tab configuration

2. `/src/app/components/PatientConsultations.tsx` (NEW)
   - Main consultation display component

3. `/src/app/components/dashboards/PatientDashboard.tsx`
   - Added consultations tab
   - Imported PatientConsultations component

4. `/src/app/components/DoctorSchedulingCard.tsx`
   - Updated toast message to mention Consultation tab

## Testing

### Test Scenario 1: No Consultations
1. Login as new patient
2. Click Consultation tab
3. ✓ Should see empty state with calendar icon

### Test Scenario 2: Pending Consultation
1. Complete an assessment
2. Schedule a doctor consultation
3. Click Consultation tab
4. ✓ Should see consultation card with "Pending" status
5. ✓ Should see AI risk assessment
6. ✓ Should see schedule details

### Test Scenario 3: Completed Consultation
(Requires doctor to complete diagnosis)
1. Doctor marks consultation as completed
2. Doctor adds diagnosis
3. Patient refreshes Consultation tab
4. ✓ Should see "Completed" status
5. ✓ Should see green diagnosis section
6. ✓ Should see prognosis and treatment plan

## Next Steps

### For Doctor Dashboard:
- [ ] Show consultations queue
- [ ] Add "Start Review" button
- [ ] Add diagnosis form
- [ ] Mark consultation as completed

### Future Enhancements:
- [ ] Real-time updates (Supabase Realtime)
- [ ] Push notifications when status changes
- [ ] Add consultation notes/comments
- [ ] Allow rescheduling
- [ ] Add follow-up appointments
- [ ] Print diagnosis as PDF
- [ ] Share diagnosis via email

## Benefits

✅ **Clear Status Tracking** - Patients always know consultation status
✅ **Centralized View** - All consultations in one place
✅ **Diagnosis Access** - Easy access to doctor's recommendations
✅ **Transparency** - Full visibility into medical process
✅ **Better UX** - Removes confusing "System" tab
✅ **Professional** - Mimics real clinic appointment systems
