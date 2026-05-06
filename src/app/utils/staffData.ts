// Staff data management
import type { Staff } from '../types/database';

// Sample staff data (matching Supabase INT4 IDs)
export const sampleStaff: Staff[] = [
  {
    staff_id: 1,
    staff_name: 'Dr. Maria Santos',
    role: 'Physician',
    credentials: 'MD, FPCP'
  },
  {
    staff_id: 2,
    staff_name: 'Nurse John Cruz',
    role: 'Registered Nurse',
    credentials: 'RN, BSN'
  },
  {
    staff_id: 3,
    staff_name: 'Dr. Ana Reyes',
    role: 'General Practitioner',
    credentials: 'MD'
  }
];

export const getStaff = (): Staff[] => {
  const stored = localStorage.getItem('staff');
  if (stored) {
    return JSON.parse(stored);
  }

  // Initialize with sample data
  localStorage.setItem('staff', JSON.stringify(sampleStaff));
  return sampleStaff;
};

export const getStaffById = (id: number): Staff | null => {
  const staff = getStaff();
  return staff.find(s => s.staff_id === id) || null;
};

export const getCurrentStaff = (): Staff | null => {
  const staffJson = localStorage.getItem('currentStaff');
  return staffJson ? JSON.parse(staffJson) : null;
};

export const setCurrentStaff = (staff: Staff | null) => {
  if (staff) {
    localStorage.setItem('currentStaff', JSON.stringify(staff));
  } else {
    localStorage.removeItem('currentStaff');
  }
};
