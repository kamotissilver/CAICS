// Database types matching Supabase schema (INT4 primary keys)

export interface Barangay {
  barangay_id: number;
  barangay_name: string;
  health_center_address: string;
}

export interface Staff {
  staff_id: number;
  staff_name: string;
  role: string;
  credentials: string;
}

export interface Patient {
  patient_id: number;
  barangay_id: number;
  first_name: string;
  last_name: string;
  birth_date: string; // DATE type
  gender: string; // varchar
  phone: string; // varchar(15)
}

export interface VitalSigns {
  vital_id: number;
  bp_systolic: number; // int4
  bp_diastolic: number; // int4
  heart_rate: number; // int4
  temp: number; // numeric(4,1)
  oxygen_sat: number; // int4
  timestamp: string; // timestamp
  input_mode: string; // varchar (Manual/Auto)
}

export interface Doctor {
  doctor_id: number;
  staff_id: number; // FK to staffs
  specialization: string;
  license_number: string;
}

export interface Schedule {
  schedule_id: number;
  doctor_id: number; // FK to doctors
  barangay_id: number; // FK to barangays
  day_of_week: string;
  start_time: string; // time
  end_time: string; // time
}

export interface Assessment {
  assessment_id: number;
  patient_id: number; // FK to patients
  vital_id: number; // FK to vital_signs, NOT NULL, UNIQUE
  schedule_id: number; // FK to schedules, NOT NULL
  reported_symptoms: string; // TEXT
  ai_risk_score: number | null; // NUMERIC
  ai_recommendation: string | null; // TEXT
  timestamp: string; // TIMESTAMP
}

export interface Diagnosis {
  diag_id: number;
  assessment_id: number; // FK to assessments
  doctor_id: number; // FK to doctors
  prognosis: string;
  treatment_plan: string;
  validation_status: string; // varchar
  timestamp: string; // timestamp
}

export interface Feedback {
  feedback_id: number;
  patient_id: number; // FK to patients
  diag_id: number; // FK to diagnosis
  rating: number; // int4
  comments: string;
  submission_date: string; // timestamp
}

// View models with joined data for app use
export interface PatientProfile extends Patient {
  barangay_name?: string;
  health_center_address?: string;
  // Email and password handled by Supabase Auth, not in patients table
  email?: string;
  fullName?: string;
  // Additional fields for UI (not in DB)
  height?: string;
  weight?: string;
  bloodGroup?: string;
  emergencyContact?: string;
}

export interface VitalSignsWithContext extends VitalSigns {
  patient_name?: string;
  staff_name?: string;
  assessment?: Assessment;
}

export interface AssessmentWithDetails extends Assessment {
  patient_name?: string;
  vital_signs?: VitalSigns;
  diagnoses?: Diagnosis[];
}

export interface DiagnosisWithContext extends Diagnosis {
  assessment?: AssessmentWithDetails;
  doctor_name?: string;
  doctor_specialization?: string;
  feedback?: Feedback[];
}
