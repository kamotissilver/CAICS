// Authentication types for C.A.I.C.S Health Monitor

export type UserRole = 'patient' | 'doctor' | 'bhw';

export interface User {
  id: number;
  email: string;
  password: string;
  role: UserRole;
  name: string;
  // Role-specific IDs (matching Supabase INT4 schema)
  patient_id?: number;
  doctor_id?: number;
  staff_id?: number; // For BHW and Doctor
  bhw_id?: number; // For BHW
  barangay_id?: number; // For BHW
}

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface RegistrationData {
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  barangayId?: number;
  // Doctor-specific
  staffId?: number;
  specialization?: string;
  licenseNumber?: string;
  // BHW-specific
  trainingCertification?: string;
  bhw_id_num?: number;
  // Additional fields
  height?: string;
  weight?: string;
  bloodGroup?: string;
  emergencyContact?: string;
  // Internal fields for linking profiles
  patient_id_num?: number;
  doctor_id_num?: number;
}
