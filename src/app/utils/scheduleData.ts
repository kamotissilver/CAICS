// Schedule data management (aligned with Supabase schema)
import type { Schedule } from '../types/database';

// Sample schedules
export const sampleSchedules: Schedule[] = [
  {
    schedule_id: 1,
    doctor_id: 1, // Dr. Maria Santos
    barangay_id: 1, // Barangay San Jose
    day_of_week: 'Monday',
    start_time: '08:00:00',
    end_time: '12:00:00'
  },
  {
    schedule_id: 2,
    doctor_id: 1,
    barangay_id: 2, // Barangay Santa Cruz
    day_of_week: 'Tuesday',
    start_time: '13:00:00',
    end_time: '17:00:00'
  },
  {
    schedule_id: 3,
    doctor_id: 2, // Dr. Ana Reyes (assuming doctor_id 2)
    barangay_id: 3, // Barangay Poblacion
    day_of_week: 'Wednesday',
    start_time: '09:00:00',
    end_time: '13:00:00'
  }
];

export const getSchedules = (): Schedule[] => {
  const stored = localStorage.getItem('schedules');
  if (stored) {
    return JSON.parse(stored);
  }

  // Initialize with sample data
  localStorage.setItem('schedules', JSON.stringify(sampleSchedules));
  return sampleSchedules;
};

export const getScheduleById = (scheduleId: number): Schedule | null => {
  const schedules = getSchedules();
  return schedules.find(s => s.schedule_id === scheduleId) || null;
};

export const getSchedulesByBarangay = (barangayId: number): Schedule[] => {
  const schedules = getSchedules();
  return schedules.filter(s => s.barangay_id === barangayId);
};

export const getSchedulesByDoctor = (doctorId: number): Schedule[] => {
  const schedules = getSchedules();
  return schedules.filter(s => s.doctor_id === doctorId);
};
