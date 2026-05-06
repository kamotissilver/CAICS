// BHW service for managing BHW registrations and records
import { supabase } from './supabase/client';

export interface BHWRegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  barangayId: number;
  trainingCertification: string;
}

export interface BHWProfile {
  bhw_id: number;
  staff_id: number;
  staff_name: string;
  barangay_id: number;
  training_certification: string;
  email: string;
}

export const registerBHW = async (data: BHWRegistrationData): Promise<BHWProfile> => {
  try {
    // Step 1: Create staff record
    const { data: staffData, error: staffError } = await supabase
      .from('staffs')
      .insert({
        staff_name: `${data.firstName} ${data.lastName}`,
        role: 'BHW',
        credentials: data.trainingCertification
      })
      .select()
      .single();

    if (staffError) {
      console.error('Error creating staff record:', staffError);
      throw new Error('Failed to create staff record: ' + staffError.message);
    }

    // Step 2: Create BHW record
    const { data: bhwData, error: bhwError } = await supabase
      .from('barangay_health_workers')
      .insert({
        staff_id: staffData.staff_id,
        barangay_id: data.barangayId,
        training_certification: data.trainingCertification
      })
      .select()
      .single();

    if (bhwError) {
      console.error('Error creating BHW record:', bhwError);
      // Rollback: delete staff record
      await supabase.from('staffs').delete().eq('staff_id', staffData.staff_id);
      throw new Error('Failed to create BHW record: ' + bhwError.message);
    }

    const bhwProfile: BHWProfile = {
      bhw_id: bhwData.bhw_id,
      staff_id: staffData.staff_id,
      staff_name: staffData.staff_name,
      barangay_id: bhwData.barangay_id,
      training_certification: bhwData.training_certification,
      email: data.email
    };

    return bhwProfile;
  } catch (error: any) {
    console.error('Register BHW error:', error);
    throw error;
  }
};

export const getBHWProfile = async (bhwId: number): Promise<BHWProfile | null> => {
  try {
    const { data, error } = await supabase
      .from('barangay_health_workers')
      .select(`
        bhw_id,
        staff_id,
        barangay_id,
        training_certification,
        staffs (
          staff_name
        )
      `)
      .eq('bhw_id', bhwId)
      .single();

    if (error || !data) {
      console.error('Error fetching BHW profile:', error);
      return null;
    }

    return {
      bhw_id: data.bhw_id,
      staff_id: data.staff_id,
      staff_name: data.staffs?.staff_name || 'Unknown BHW',
      barangay_id: data.barangay_id,
      training_certification: data.training_certification,
      email: '' // Email stored in auth, not in BHW table
    };
  } catch (error) {
    console.error('Get BHW profile error:', error);
    return null;
  }
};
