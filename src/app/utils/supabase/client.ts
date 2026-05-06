// Supabase client configuration
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pcudrrxqtafnxuwrjren.supabase.co';
const supabaseAnonKey = 'sb_publishable_l_-H4-3uzx_mf_OwwxpFXQ_ce8V4QPH';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types for TypeScript autocomplete
export type Database = {
  public: {
    Tables: {
      barangays: {
        Row: {
          barangay_id: number;
          barangay_name: string;
          health_center_address: string;
        };
        Insert: Omit<Database['public']['Tables']['barangays']['Row'], 'barangay_id'>;
        Update: Partial<Database['public']['Tables']['barangays']['Insert']>;
      };
      staffs: {
        Row: {
          staff_id: number;
          staff_name: string;
          role: string;
          credentials: string;
        };
        Insert: Omit<Database['public']['Tables']['staffs']['Row'], 'staff_id'>;
        Update: Partial<Database['public']['Tables']['staffs']['Insert']>;
      };
      patients: {
        Row: {
          patient_id: number;
          barangay_id: number;
          first_name: string;
          last_name: string;
          birth_date: string;
          gender: string;
          phone: string;
        };
        Insert: Omit<Database['public']['Tables']['patients']['Row'], 'patient_id'>;
        Update: Partial<Database['public']['Tables']['patients']['Insert']>;
      };
      vital_signs: {
        Row: {
          vital_id: number;
          bp_systolic: number;
          bp_diastolic: number;
          heart_rate: number;
          temp: number;
          oxygen_sat: number;
          timestamp: string;
          input_mode: string;
        };
        Insert: Omit<Database['public']['Tables']['vital_signs']['Row'], 'vital_id' | 'timestamp'>;
        Update: Partial<Database['public']['Tables']['vital_signs']['Insert']>;
      };
      doctors: {
        Row: {
          doctor_id: number;
          staff_id: number;
          specialization: string;
          license_number: string;
        };
        Insert: Omit<Database['public']['Tables']['doctors']['Row'], 'doctor_id'>;
        Update: Partial<Database['public']['Tables']['doctors']['Insert']>;
      };
      schedules: {
        Row: {
          schedule_id: number;
          doctor_id: number;
          barangay_id: number;
          day_of_week: string;
          start_time: string;
          end_time: string;
        };
        Insert: Omit<Database['public']['Tables']['schedules']['Row'], 'schedule_id'>;
        Update: Partial<Database['public']['Tables']['schedules']['Insert']>;
      };
      assessments: {
        Row: {
          assessment_id: number;
          patient_id: number;
          vital_id: number;
          schedule_id: number;
          reported_symptoms: string;
          ai_risk_score: number | null;
          ai_recommendation: string | null;
          timestamp: string;
        };
        Insert: Omit<Database['public']['Tables']['assessments']['Row'], 'assessment_id' | 'timestamp'>;
        Update: Partial<Database['public']['Tables']['assessments']['Insert']>;
      };
      diagnosis: {
        Row: {
          diag_id: number;
          assessment_id: number;
          doctor_id: number;
          prognosis: string;
          treatment_plan: string;
          validation_status: string;
          timestamp: string;
        };
        Insert: Omit<Database['public']['Tables']['diagnosis']['Row'], 'diag_id' | 'timestamp'>;
        Update: Partial<Database['public']['Tables']['diagnosis']['Insert']>;
      };
      feedbacks: {
        Row: {
          feedback_id: number;
          patient_id: number;
          diag_id: number;
          rating: number;
          comments: string;
          submission_date: string;
        };
        Insert: Omit<Database['public']['Tables']['feedbacks']['Row'], 'feedback_id' | 'submission_date'>;
        Update: Partial<Database['public']['Tables']['feedbacks']['Insert']>;
      };
      doctor_consultations: {
        Row: {
          consultation_id: number;
          assessment_id: number;
          doctor_id: number;
          schedule_id: number;
          status: string;
          requested_at: string;
          reviewed_at: string | null;
          completed_at: string | null;
          notes: string | null;
        };
        Insert: Omit<Database['public']['Tables']['doctor_consultations']['Row'], 'consultation_id' | 'requested_at' | 'reviewed_at' | 'completed_at'>;
        Update: Partial<Database['public']['Tables']['doctor_consultations']['Insert']>;
      };
      barangay_health_workers: {
        Row: {
          bhw_id: number;
          staff_id: number;
          barangay_id: number;
          training_certification: string;
        };
        Insert: Omit<Database['public']['Tables']['barangay_health_workers']['Row'], 'bhw_id'>;
        Update: Partial<Database['public']['Tables']['barangay_health_workers']['Insert']>;
      };
    };
  };
};
