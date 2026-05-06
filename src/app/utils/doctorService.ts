// Doctor service for managing doctor registrations and records
import { supabase } from './supabase/client';

export interface DoctorRegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  specialization: string;
  licenseNumber: string;
}

export interface DoctorProfile {
  doctor_id: number;
  staff_id: number;
  staff_name: string;
  specialization: string;
  license_number: string;
  email: string;
}

export const registerDoctor = async (data: DoctorRegistrationData): Promise<DoctorProfile> => {
  try {
    // Step 1: Create staff record
    const { data: staffData, error: staffError } = await supabase
      .from('staffs')
      .insert({
        staff_name: `Dr. ${data.firstName} ${data.lastName}`,
        role: 'Doctor',
        credentials: `MD, ${data.specialization}`
      })
      .select()
      .single();

    if (staffError) {
      console.error('Error creating staff record:', staffError);
      throw new Error('Failed to create staff record: ' + staffError.message);
    }

    // Step 2: Create doctor record
    const { data: doctorData, error: doctorError } = await supabase
      .from('doctors')
      .insert({
        staff_id: staffData.staff_id,
        specialization: data.specialization,
        license_number: data.licenseNumber
      })
      .select()
      .single();

    if (doctorError) {
      console.error('Error creating doctor record:', doctorError);
      // Rollback: delete staff record
      await supabase.from('staffs').delete().eq('staff_id', staffData.staff_id);
      throw new Error('Failed to create doctor record: ' + doctorError.message);
    }

    const doctorProfile: DoctorProfile = {
      doctor_id: doctorData.doctor_id,
      staff_id: staffData.staff_id,
      staff_name: staffData.staff_name,
      specialization: doctorData.specialization,
      license_number: doctorData.license_number,
      email: data.email
    };

    return doctorProfile;
  } catch (error: any) {
    console.error('Register doctor error:', error);
    throw error;
  }
};

export const getDoctorProfile = async (doctorId: number): Promise<DoctorProfile | null> => {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .select(`
        doctor_id,
        staff_id,
        specialization,
        license_number,
        staffs (
          staff_name
        )
      `)
      .eq('doctor_id', doctorId)
      .single();

    if (error || !data) {
      console.error('Error fetching doctor profile:', error);
      return null;
    }

    return {
      doctor_id: data.doctor_id,
      staff_id: data.staff_id,
      staff_name: data.staffs?.staff_name || 'Unknown Doctor',
      specialization: data.specialization,
      license_number: data.license_number,
      email: '' // Email stored in auth, not in doctor table
    };
  } catch (error) {
    console.error('Get doctor profile error:', error);
    return null;
  }
};
