// Role-based system types

export type UserRole = 'patient' | 'staff' | 'doctor';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  name: string;
  // Role-specific IDs
  patient_id?: number;
  staff_id?: number;
  doctor_id?: number;
}

export interface RoleDashboardConfig {
  role: UserRole;
  primaryAction: string;
  navigationItems: string[];
  theme: {
    primary: string;
    secondary: string;
  };
}

export const ROLE_CONFIGS: Record<UserRole, RoleDashboardConfig> = {
  patient: {
    role: 'patient',
    primaryAction: 'Add Vitals',
    navigationItems: ['Home', 'Vitals', 'Trends', 'Profile'],
    theme: {
      primary: '#1E88E5', // Medical Blue
      secondary: '#00693E', // De La Salle Green
    },
  },
  staff: {
    role: 'staff',
    primaryAction: 'Register Patient',
    navigationItems: ['Queue', 'Capture', 'Residents', 'Profile'],
    theme: {
      primary: '#00693E', // De La Salle Green
      secondary: '#1E88E5', // Medical Blue
    },
  },
  doctor: {
    role: 'doctor',
    primaryAction: 'Review Cases',
    navigationItems: ['Consultations', 'Schedule', 'Patients', 'Profile'],
    theme: {
      primary: '#00693E', // De La Salle Green
      secondary: '#0D47A1', // Dark Medical Blue
    },
  },
};
