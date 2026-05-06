// Seed initial data into Supabase
import { supabase } from './client';

export const seedInitialData = async () => {
  try {
    // Check if barangays already exist
    const { data: existingBarangays } = await supabase
      .from('barangays')
      .select('barangay_id')
      .limit(1);

    if (existingBarangays && existingBarangays.length > 0) {
      console.log('✅ Supabase connected - Data already seeded');
      return { success: true, message: 'Data already exists' };
    }

    // Seed barangays
    const { error: barangayError } = await supabase
      .from('barangays')
      .insert([
        {
          barangay_name: 'Barangay San Jose',
          health_center_address: '123 Main St, San Jose'
        },
        {
          barangay_name: 'Barangay Santa Cruz',
          health_center_address: '456 Health Ave, Santa Cruz'
        },
        {
          barangay_name: 'Barangay Poblacion',
          health_center_address: '789 Center St, Poblacion'
        },
        {
          barangay_name: 'Barangay San Miguel',
          health_center_address: '321 Community Rd, San Miguel'
        },
        {
          barangay_name: 'Barangay Del Pilar',
          health_center_address: '654 Health Plaza, Del Pilar'
        }
      ]);

    if (barangayError) {
      console.error('Error seeding barangays:', barangayError);
    } else {
      console.log('Barangays seeded successfully');
    }

    // Seed staffs
    const { error: staffError } = await supabase
      .from('staffs')
      .insert([
        {
          staff_name: 'Nurse John Cruz',
          role: 'Registered Nurse',
          credentials: 'RN, BSN'
        },
        {
          staff_name: 'Nurse Maria Lopez',
          role: 'Registered Nurse',
          credentials: 'RN'
        },
        {
          staff_name: 'Admin Staff',
          role: 'Administrative',
          credentials: 'Office Manager'
        },
        {
          staff_name: 'Pharmacist Jane Doe',
          role: 'Pharmacist',
          credentials: 'RPh'
        },
        {
          staff_name: 'Lab Tech Carlos',
          role: 'Laboratory Technician',
          credentials: 'RMT'
        },
        {
          staff_name: 'Dr. Maria Santos',
          role: 'Doctor',
          credentials: 'MD, Obstetrician-Gynecologist'
        },
        {
          staff_name: 'Dr. Pedro Reyes',
          role: 'Doctor',
          credentials: 'MD, Pediatrics'
        },
        {
          staff_name: 'Dr. Ana Cruz',
          role: 'Doctor',
          credentials: 'MD, Family Medicine'
        }
      ]);

    if (staffError) {
      console.error('Error seeding staffs:', staffError);
    } else {
      console.log('Staffs seeded successfully');
    }

    // Seed doctors (staff_ids 6, 7, 8 from above)
    const { error: doctorError } = await supabase
      .from('doctors')
      .insert([
        {
          staff_id: 6,
          specialization: 'Obstetrician-Gynecologist',
          license_number: 'PRC-IM-123456'
        },
        {
          staff_id: 7,
          specialization: 'Pediatrics',
          license_number: 'PRC-PED-654321'
        },
        {
          staff_id: 8,
          specialization: 'Family Medicine',
          license_number: 'PRC-FM-789012'
        }
      ]);

    if (doctorError) {
      console.error('Error seeding doctors:', doctorError);
    } else {
      console.log('Doctors seeded successfully');
    }

    // Seed schedules (doctor_ids 1, 2, 3 from above)
    const { error: scheduleError } = await supabase
      .from('schedules')
      .insert([
        // Dr. Maria Santos (OB-GYN) - doctor_id 1
        {
          doctor_id: 1,
          barangay_id: 1,
          day_of_week: 'Monday',
          start_time: '09:00:00',
          end_time: '12:00:00'
        },
        {
          doctor_id: 1,
          barangay_id: 2,
          day_of_week: 'Wednesday',
          start_time: '13:00:00',
          end_time: '17:00:00'
        },
        // Dr. Pedro Reyes (Pediatrics) - doctor_id 2
        {
          doctor_id: 2,
          barangay_id: 1,
          day_of_week: 'Tuesday',
          start_time: '09:00:00',
          end_time: '12:00:00'
        },
        {
          doctor_id: 2,
          barangay_id: 3,
          day_of_week: 'Thursday',
          start_time: '14:00:00',
          end_time: '18:00:00'
        },
        // Dr. Ana Cruz (Family Medicine) - doctor_id 3
        {
          doctor_id: 3,
          barangay_id: 1,
          day_of_week: 'Wednesday',
          start_time: '13:00:00',
          end_time: '17:00:00'
        },
        {
          doctor_id: 3,
          barangay_id: 2,
          day_of_week: 'Friday',
          start_time: '09:00:00',
          end_time: '13:00:00'
        },
        {
          doctor_id: 3,
          barangay_id: 4,
          day_of_week: 'Monday',
          start_time: '14:00:00',
          end_time: '18:00:00'
        }
      ]);

    if (scheduleError) {
      console.error('Error seeding schedules:', scheduleError);
    } else {
      console.log('Schedules seeded successfully');
    }

    console.log('✅ All initial data seeded successfully!');
    return { success: true, message: 'Initial data seeded' };
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    return { success: false, message: 'Failed to seed data' };
  }
};
