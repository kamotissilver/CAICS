// Authentication service using Supabase Auth
import { supabase } from './supabase/client';
import type { User, UserRole, LoginCredentials, RegistrationData } from '../types/auth';

const CURRENT_USER_KEY = 'caics_current_user';

// Login with Supabase Auth
export const login = async (credentials: LoginCredentials): Promise<User | null> => {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      console.error('Login error:', error.message);
      return null;
    }

    if (!authData.user) {
      return null;
    }

    // Check if role matches
    const userRole = authData.user.user_metadata?.role as UserRole;
    if (userRole !== credentials.role) {
      await supabase.auth.signOut();
      return null;
    }

    const user: User = {
      id: parseInt(authData.user.id.slice(0, 8), 16),
      email: authData.user.email!,
      password: '',
      role: userRole,
      name: authData.user.user_metadata?.name || '',
      patient_id: authData.user.user_metadata?.patient_id,
      doctor_id: authData.user.user_metadata?.doctor_id,
      staff_id: authData.user.user_metadata?.staff_id,
      bhw_id: authData.user.user_metadata?.bhw_id,
      barangay_id: authData.user.user_metadata?.barangay_id,
    };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  } catch (error: any) {
    console.error('Login exception:', error);
    return null;
  }
};

// Register with Supabase Auth
export const register = async (data: RegistrationData): Promise<User> => {
  try {
    const metadata: Record<string, any> = {
      role: data.role,
      name: `${data.firstName} ${data.lastName}`,
    };

    if (data.role === 'patient') {
      metadata.patient_id = data.patient_id_num;
    } else if (data.role === 'doctor') {
      metadata.staff_id = data.staffId;
      metadata.doctor_id = data.doctor_id_num;
    } else if (data.role === 'bhw') {
      metadata.staff_id = data.staffId;
      metadata.bhw_id = data.bhw_id_num;
      metadata.barangay_id = data.barangayId;
    }

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: metadata,
      },
    });

    if (error) {
      console.error('Registration error:', error.message);
      throw new Error(error.message);
    }

    if (!authData.user) {
      throw new Error('Registration failed');
    }

    const user: User = {
      id: parseInt(authData.user.id.slice(0, 8), 16),
      email: authData.user.email!,
      password: '',
      role: data.role,
      name: metadata.name,
      patient_id: metadata.patient_id,
      doctor_id: metadata.doctor_id,
      staff_id: metadata.staff_id,
      bhw_id: metadata.bhw_id,
      barangay_id: metadata.barangay_id,
    };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  } catch (error: any) {
    console.error('Register exception:', error);
    throw error;
  }
};

// Get current user from session
export const getCurrentUser = async (): Promise<User | null> => {
  // Check localStorage first
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (stored) {
    return JSON.parse(stored);
  }

  // Check Supabase session
  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.user) {
      const user: User = {
        id: parseInt(session.user.id.slice(0, 8), 16),
        email: session.user.email!,
        password: '',
        role: session.user.user_metadata?.role as UserRole,
        name: session.user.user_metadata?.name || '',
        patient_id: session.user.user_metadata?.patient_id,
        doctor_id: session.user.user_metadata?.doctor_id,
        staff_id: session.user.user_metadata?.staff_id,
        bhw_id: session.user.user_metadata?.bhw_id,
        barangay_id: session.user.user_metadata?.barangay_id,
      };

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
    }
  } catch (error) {
    console.error('Get session error:', error);
  }

  return null;
};

// Logout from Supabase
export const logout = async () => {
  await supabase.auth.signOut();
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Legacy functions for compatibility
export const getUsers = (): User[] => {
  return [];
};

export const updateUser = async (userId: number, updates: Partial<User>): Promise<User | null> => {
  return null;
};

export const seedDemoUsers = () => {
  // No longer needed with Supabase Auth
};
