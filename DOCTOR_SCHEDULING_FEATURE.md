# Doctor Scheduling Feature

## Overview

After AI Health Recommendations, a **"Next Clinical Action"** section now appears to guide patients toward professional medical care.

## Why This Matters

**AI ≠ Medical Decision**
- AI provides guidance and insights
- Only licensed doctors can diagnose and treat
- This feature bridges AI recommendations to real medical care

## How It Works

### 1. **Urgency Assessment**

Based on vital signs risk score:
- **HIGH PRIORITY** (60-100): Immediate attention needed
- **MODERATE** (30-59): Schedule consultation soon  
- **ROUTINE** (0-29): Regular check-up recommended

### 2. **Smart Specialist Recommendation**

The system suggests the right specialist based on:
- **Risk Score**: High risk → Internal Medicine
- **Symptoms Keywords**:
  - "pregnant", "pregnancy" → Obstetrician-Gynecologist
  - "child", "baby", "infant" → Pediatrics
  - Default → Family Medicine

### 3. **Available Schedules**

Shows doctors available in the patient's barangay:
- Doctor name and specialization
- Day of week and time slots
- Location (barangay)
- **Recommended specialists highlighted**

### 4. **Easy Selection**

Patients can:
- Browse all available schedules
- See which doctors are recommended
- Select a schedule with one click
- Schedule gets linked to their assessment

## Database Schema

### Doctors Table
```
doctor_id (PK)  | staff_id (FK) | specialization              | license_number
1               | 6             | Obstetrician-Gynecologist   | PRC-IM-123456
2               | 7             | Pediatrics                  | PRC-PED-654321
3               | 8             | Family Medicine             | PRC-FM-789012
```

### Schedules Table
```
schedule_id | doctor_id | barangay_id | day_of_week | start_time | end_time
1           | 1         | 1           | Monday      | 09:00:00   | 12:00:00
2           | 2         | 1           | Tuesday     | 09:00:00   | 12:00:00
3           | 3         | 1           | Wednesday   | 13:00:00   | 17:00:00
```

## User Experience

### Patient View (Home Tab)

1. **Vital Signs Cards** - Current health metrics
2. **AI Health Recommendations** - AI analysis and advice
3. **Next Clinical Action** (NEW!) - Doctor scheduling
   - Shows urgency banner
   - Recommends specialist
   - Lists available schedules
   - Highlights best match

### Visual Hierarchy

```
┌─────────────────────────────────┐
│  Vital Signs Cards              │
└─────────────────────────────────┘
          ↓
┌─────────────────────────────────┐
│  🌟 AI Health Recommendations   │
│  - Analysis of vital signs      │
│  - Health advice                │
└─────────────────────────────────┘
          ↓
┌─────────────────────────────────┐
│  🩺 Next Clinical Action        │
│  ┌───────────────────────────┐  │
│  │ ⚠️ HIGH PRIORITY           │  │
│  │ Immediate attention needed│  │
│  └───────────────────────────┘  │
│                                 │
│  👨‍⚕️ Recommended Specialist      │
│  [Pediatrics] (Based on symptoms)│
│                                 │
│  📅 Available Schedules         │
│  ┌─────────────────────────┐   │
│  │ Dr. Pedro Reyes         │   │
│  │ Pediatrics [Recommended]│   │
│  │ Tuesday 9:00-12:00      │   │
│  │ Barangay San Jose       │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

## Technical Implementation

### Component: `DoctorSchedulingCard.tsx`

**Props:**
- `riskScore` - AI calculated risk (0-100)
- `symptoms` - Patient's reported symptoms
- `patientBarangayId` - Patient's location
- `onSchedule` - Callback when schedule selected

**Features:**
- Fetches doctors from Supabase
- Joins with staffs table for names
- Filters schedules by barangay
- Smart specialization matching
- Real-time data updates

### Integration

Added to `PatientDashboard.tsx` home tab:
```tsx
<AIRecommendations recommendations={getRecommendations()} />
<DoctorSchedulingCard
  riskScore={calculateRiskScore()}
  symptoms="Recent vital signs assessment"
  patientBarangayId={patient.barangayId}
/>
```

## Setup Instructions

### 1. Clear Existing Seed Data (If Already Seeded)

Run in Supabase SQL Editor:
```sql
-- Clear existing data (in reverse order due to foreign keys)
DELETE FROM schedules;
DELETE FROM doctors;
DELETE FROM staffs WHERE staff_id > 5; -- Keep original nurses/admin
DELETE FROM assessments;
DELETE FROM vital_signs;
```

### 2. Re-seed Database

Refresh your app - the seed function will automatically run and populate:
- 8 staff members (nurses, admin, 3 doctors)
- 3 doctors with specializations
- 7 schedules across multiple barangays

### 3. Verify Data

Check Supabase tables:
- `staffs` - Should have 8 records
- `doctors` - Should have 3 records
- `schedules` - Should have 7 records

## Testing

1. **Register as Patient** with barangay selection
2. **Create Assessment** with vital signs
3. **Check Home Tab** - Should see:
   - Vital signs cards
   - AI recommendations
   - Doctor scheduling card with:
     - Urgency level
     - Recommended specialist
     - Available schedules in your barangay

4. **Click a Schedule** - Should see:
   - Selection confirmed (green background)
   - Toast notification
   - Schedule can be linked to assessment

## Future Enhancements

- [ ] Actual appointment booking (save to new `appointments` table)
- [ ] Doctor availability calendar
- [ ] Patient appointment history
- [ ] Email/SMS appointment reminders
- [ ] Doctor confirmation workflow
- [ ] Waitlist management
- [ ] Telemedicine integration
- [ ] Rating/feedback for doctors

## Benefits

✅ **Guides patients** to appropriate care
✅ **Prevents confusion** about next steps
✅ **Reduces missed follow-ups**
✅ **Improves health outcomes**
✅ **Smart specialization matching**
✅ **Location-aware** (filters by barangay)
✅ **Professional emphasis** (AI assists, doctors decide)
