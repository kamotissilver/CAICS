// Cloud database using Supabase (aligned with INT4 schema)
import { supabase } from './supabase/client';
import type {
  Barangay,
  Staff,
  Patient,
  VitalSigns,
  Assessment,
  Diagnosis,
  Feedback,
  PatientProfile as PatientProfileType
} from '../types/database';

// Extended PatientProfile for app use (includes UI fields not in DB)
export interface PatientProfile {
  id: number; // patient_id
  email: string; // Stored separately in Supabase Auth
  password?: string; // For local testing only
  fullName: string; // Computed from first_name + last_name
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  height?: string; // UI-only field
  weight?: string; // UI-only field
  bloodGroup?: string; // UI-only field
  emergencyContact?: string; // UI-only field
  barangayId?: number;
}

export interface VitalSignsRecord {
  id: number; // vital_id
  patientId?: number; // For local tracking (not in DB)
  staffId?: number;
  heartRate?: number; // heart_rate
  spo2?: number; // oxygen_sat
  temperature?: number; // temp
  systolic?: number; // bp_systolic
  diastolic?: number; // bp_diastolic
  source: 'Manual' | 'Auto'; // input_mode
  timestamp: string;
}

// Export database types
export type {
  Barangay,
  Staff,
  Patient,
  VitalSigns,
  Assessment,
  Diagnosis,
  Feedback
}

// Patient Management
export const registerPatient = async (data: Omit<PatientProfile, 'id'>): Promise<PatientProfile> => {
  // Check if email already exists (local check for now)
  const { data: existingPatients } = await supabase
    .from('patients')
    .select('patient_id')
    .eq('phone', data.phone)
    .single();

  if (existingPatients) {
    throw new Error('Phone number already registered');
  }

  // Insert into Supabase patients table
  const { data: insertedPatient, error } = await supabase
    .from('patients')
    .insert({
      first_name: data.firstName,
      last_name: data.lastName,
      birth_date: data.dateOfBirth,
      gender: data.gender,
      phone: data.phone,
      barangay_id: data.barangayId || 1 // Default to barangay 1
    })
    .select()
    .single();

  if (error) {
    console.error('Supabase insert error:', error);
    throw new Error('Failed to register patient: ' + error.message);
  }

  const newPatient: PatientProfile = {
    id: insertedPatient.patient_id,
    firstName: insertedPatient.first_name,
    lastName: insertedPatient.last_name,
    fullName: `${insertedPatient.first_name} ${insertedPatient.last_name}`,
    dateOfBirth: insertedPatient.birth_date,
    gender: insertedPatient.gender,
    phone: insertedPatient.phone,
    barangayId: insertedPatient.barangay_id,
    email: data.email,
    password: data.password,
    height: data.height,
    weight: data.weight,
    bloodGroup: data.bloodGroup,
    emergencyContact: data.emergencyContact
  };

  // Store locally for session management
  localStorage.setItem('currentPatient', JSON.stringify(newPatient));

  return newPatient;
};

export const loginPatient = (email: string, password: string): PatientProfile | null => {
  // For now, use localStorage for auth (will migrate to Supabase Auth later)
  const stored = localStorage.getItem('localPatients');
  const patients = stored ? JSON.parse(stored) : [];
  const patient = patients.find((p: PatientProfile) => p.email === email && p.password === password);

  if (patient) {
    localStorage.setItem('currentPatient', JSON.stringify(patient));
    return patient;
  }

  return null;
};

export const logoutPatient = () => {
  localStorage.removeItem('currentPatient');
};

export const getCurrentPatient = (): PatientProfile | null => {
  const patient = localStorage.getItem('currentPatient');
  return patient ? JSON.parse(patient) : null;
};

export const getPatients = async (): Promise<PatientProfile[]> => {
  const { data, error } = await supabase
    .from('patients')
    .select('*');

  if (error) {
    console.error('Error fetching patients:', error);
    return [];
  }

  return (data || []).map(p => ({
    id: p.patient_id,
    firstName: p.first_name,
    lastName: p.last_name,
    fullName: `${p.first_name} ${p.last_name}`,
    dateOfBirth: p.birth_date,
    gender: p.gender,
    phone: p.phone,
    barangayId: p.barangay_id,
    email: '', // Not stored in DB
  }));
};

export const getPatientById = async (patientId: number | string): Promise<PatientProfile | null> => {
  const id = typeof patientId === 'string' ? parseInt(patientId) : patientId;

  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('patient_id', id)
    .single();

  if (error || !data) {
    console.error('Error fetching patient:', error);
    return null;
  }

  return {
    id: data.patient_id,
    firstName: data.first_name,
    lastName: data.last_name,
    fullName: `${data.first_name} ${data.last_name}`,
    dateOfBirth: data.birth_date,
    gender: data.gender,
    phone: data.phone,
    barangayId: data.barangay_id,
    email: '', // Not stored in DB
  };
};

export const updatePatientProfile = async (patientId: number, updates: Partial<PatientProfile>): Promise<PatientProfile | null> => {
  const dbUpdates: any = {};

  if (updates.firstName) dbUpdates.first_name = updates.firstName;
  if (updates.lastName) dbUpdates.last_name = updates.lastName;
  if (updates.dateOfBirth) dbUpdates.birth_date = updates.dateOfBirth;
  if (updates.gender) dbUpdates.gender = updates.gender;
  if (updates.phone) dbUpdates.phone = updates.phone;
  if (updates.barangayId) dbUpdates.barangay_id = updates.barangayId;

  const { data, error } = await supabase
    .from('patients')
    .update(dbUpdates)
    .eq('patient_id', patientId)
    .select()
    .single();

  if (error || !data) {
    console.error('Error updating patient:', error);
    return null;
  }

  const updatedPatient: PatientProfile = {
    id: data.patient_id,
    firstName: data.first_name,
    lastName: data.last_name,
    fullName: `${data.first_name} ${data.last_name}`,
    dateOfBirth: data.birth_date,
    gender: data.gender,
    phone: data.phone,
    barangayId: data.barangay_id,
    email: updates.email || '',
    height: updates.height,
    weight: updates.weight,
    bloodGroup: updates.bloodGroup,
    emergencyContact: updates.emergencyContact
  };

  // Update current patient if it's the same one
  const currentPatient = getCurrentPatient();
  if (currentPatient && currentPatient.id === patientId) {
    localStorage.setItem('currentPatient', JSON.stringify(updatedPatient));
  }

  return updatedPatient;
};

// Vital Signs Management
export const saveVitalSigns = async (
  patientId: number | string,
  vitals: Omit<VitalSignsRecord, 'id' | 'patientId' | 'timestamp' | 'source' | 'staffId'>,
  source: 'Manual' | 'Auto' = 'Manual',
  staffId?: number
): Promise<VitalSignsRecord> => {
  const pid = typeof patientId === 'string' ? parseInt(patientId) : patientId;

  const { data, error } = await supabase
    .from('vital_signs')
    .insert({
      bp_systolic: vitals.systolic || 0,
      bp_diastolic: vitals.diastolic || 0,
      heart_rate: vitals.heartRate || 0,
      temp: vitals.temperature || 0,
      oxygen_sat: vitals.spo2 || 0,
      input_mode: source,
      timestamp: new Date().toISOString() // Include timestamp until database default is configured
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving vital signs:', error);
    throw new Error('Failed to save vital signs: ' + error.message);
  }

  const newRecord: VitalSignsRecord = {
    id: data.vital_id,
    patientId: pid,
    heartRate: data.heart_rate,
    spo2: data.oxygen_sat,
    temperature: data.temp,
    systolic: data.bp_systolic,
    diastolic: data.bp_diastolic,
    source: data.input_mode as 'Manual' | 'Auto',
    timestamp: data.timestamp,
    staffId
  };

  return newRecord;
};

export const getVitalSignsRecords = async (): Promise<VitalSignsRecord[]> => {
  const { data, error } = await supabase
    .from('vital_signs')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Error fetching vital signs:', error);
    return [];
  }

  return (data || []).map(v => ({
    id: v.vital_id,
    heartRate: v.heart_rate,
    spo2: v.oxygen_sat,
    temperature: v.temp,
    systolic: v.bp_systolic,
    diastolic: v.bp_diastolic,
    source: v.input_mode as 'Manual' | 'Auto',
    timestamp: v.timestamp
  }));
};

export const getPatientVitalSigns = async (patientId: number | string, limit?: number): Promise<VitalSignsRecord[]> => {
  const pid = typeof patientId === 'string' ? parseInt(patientId) : patientId;

  // Join through assessments to get patient-specific vitals
  const { data, error } = await supabase
    .from('assessments')
    .select(`
      assessment_id,
      timestamp,
      vital_id,
      vital_signs (
        vital_id,
        bp_systolic,
        bp_diastolic,
        heart_rate,
        temp,
        oxygen_sat,
        input_mode,
        timestamp
      )
    `)
    .eq('patient_id', pid)
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Error fetching patient vital signs:', error);
    return [];
  }

  if (!data || data.length === 0) {
    console.log('No vital signs found for patient:', pid);
    return [];
  }

  console.log(`Found ${data.length} assessments for patient ${pid}`);

  const records = data
    .filter(a => a.vital_signs) // Filter out assessments without vital signs
    .map(a => ({
      id: a.vital_signs.vital_id,
      heartRate: a.vital_signs.heart_rate,
      spo2: a.vital_signs.oxygen_sat,
      temperature: a.vital_signs.temp,
      systolic: a.vital_signs.bp_systolic,
      diastolic: a.vital_signs.bp_diastolic,
      source: a.vital_signs.input_mode as 'Manual' | 'Auto',
      timestamp: a.vital_signs.timestamp
    }));

  console.log(`Returning ${records.length} vital sign records`);
  return limit ? records.slice(0, limit) : records;
};

export const getLatestVitalSigns = async (patientId: number | string): Promise<VitalSignsRecord | null> => {
  const records = await getPatientVitalSigns(patientId, 1);
  return records.length > 0 ? records[0] : null;
};

// Clear all data (for testing)
export const clearAllData = () => {
  localStorage.removeItem('patients');
  localStorage.removeItem('vitalSigns');
  localStorage.removeItem('currentPatient');
  localStorage.removeItem('patientIdCounter');
  localStorage.removeItem('vitalIdCounter');
};
