import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Calendar, Clock, Stethoscope, MapPin, User, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase } from '../utils/supabase/client';
import { toast } from 'sonner';

interface Doctor {
  doctor_id: number;
  staff_id: number;
  specialization: string;
  license_number: string;
  staff_name?: string;
}

interface Schedule {
  schedule_id: number;
  doctor_id: number;
  barangay_id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  doctor?: Doctor;
  barangay_name?: string;
}

interface DoctorSchedulingCardProps {
  riskScore?: number;
  symptoms?: string;
  patientBarangayId?: number;
  assessmentId?: number; // Latest assessment ID to link consultation
  onSchedule?: (scheduleId: number) => void;
}

export function DoctorSchedulingCard({
  riskScore = 0,
  symptoms = '',
  patientBarangayId,
  assessmentId,
  onSchedule
}: DoctorSchedulingCardProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Determine recommended specialization based on risk and symptoms
  const getRecommendedSpecialization = (): string => {
    const symptomsLower = symptoms.toLowerCase();

    // High risk - recommend internal medicine or general practitioner
    if (riskScore >= 60) {
      return 'Internal Medicine';
    }

    // Pregnancy-related symptoms
    if (symptomsLower.includes('pregnant') || symptomsLower.includes('pregnancy') ||
        symptomsLower.includes('prenatal') || symptomsLower.includes('maternity')) {
      return 'Obstetrician-Gynecologist';
    }

    // Child/pediatric symptoms
    if (symptomsLower.includes('child') || symptomsLower.includes('baby') ||
        symptomsLower.includes('infant') || symptomsLower.includes('pediatric')) {
      return 'Pediatrics';
    }

    // Default to Family Medicine
    return 'Family Medicine';
  };

  const recommendedSpec = getRecommendedSpecialization();

  useEffect(() => {
    loadDoctorsAndSchedules();
  }, [patientBarangayId]);

  const loadDoctorsAndSchedules = async () => {
    try {
      setLoading(true);

      // Fetch doctors with staff info
      const { data: doctorsData, error: doctorsError } = await supabase
        .from('doctors')
        .select(`
          doctor_id,
          staff_id,
          specialization,
          license_number,
          staffs (
            staff_name
          )
        `);

      if (doctorsError) throw doctorsError;

      const doctorsWithNames = doctorsData.map(d => ({
        doctor_id: d.doctor_id,
        staff_id: d.staff_id,
        specialization: d.specialization,
        license_number: d.license_number,
        staff_name: d.staffs?.staff_name || 'Unknown Doctor'
      }));

      setDoctors(doctorsWithNames);

      // Fetch schedules with barangay info
      const schedulesQuery = supabase
        .from('schedules')
        .select(`
          schedule_id,
          doctor_id,
          barangay_id,
          day_of_week,
          start_time,
          end_time,
          barangays (
            barangay_name
          )
        `);

      // Filter by patient's barangay if provided
      if (patientBarangayId) {
        schedulesQuery.eq('barangay_id', patientBarangayId);
      }

      const { data: schedulesData, error: schedulesError } = await schedulesQuery;

      if (schedulesError) throw schedulesError;

      const schedulesWithInfo = schedulesData.map(s => {
        const doctor = doctorsWithNames.find(d => d.doctor_id === s.doctor_id);
        return {
          schedule_id: s.schedule_id,
          doctor_id: s.doctor_id,
          barangay_id: s.barangay_id,
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          end_time: s.end_time,
          doctor,
          barangay_name: s.barangays?.barangay_name || 'Unknown Location'
        };
      });

      setSchedules(schedulesWithInfo);
    } catch (error: any) {
      console.error('Error loading doctors/schedules:', error);
      toast.error('Failed to load doctor schedules');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleClick = async (schedule: Schedule) => {
    if (!assessmentId) {
      toast.error('Please complete an assessment first before scheduling a consultation');
      return;
    }

    try {
      setSelectedSchedule(schedule.schedule_id);

      // Create doctor consultation
      const { data, error } = await supabase
        .from('doctor_consultations')
        .insert({
          assessment_id: assessmentId,
          doctor_id: schedule.doctor_id,
          schedule_id: schedule.schedule_id,
          status: 'Pending'
        })
        .select()
        .single();

      if (error) {
        // Check if already exists
        if (error.message?.includes('unique_assessment_consultation')) {
          toast.info('You already have a consultation request for this assessment');
        } else {
          throw error;
        }
      } else {
        toast.success(`Consultation requested with ${schedule.doctor?.staff_name || 'doctor'}! Check the Consultation tab to view status.`);
        if (onSchedule) {
          onSchedule(schedule.schedule_id);
        }
      }
    } catch (error: any) {
      console.error('Error creating consultation:', error);
      toast.error('Failed to request consultation: ' + error.message);
    }
  };

  const getUrgencyLevel = () => {
    if (riskScore >= 60) {
      return {
        level: 'HIGH PRIORITY',
        color: 'bg-red-100 border-red-300 text-red-800',
        message: 'Your vital signs indicate immediate medical attention is recommended.'
      };
    } else if (riskScore >= 30) {
      return {
        level: 'MODERATE',
        color: 'bg-yellow-100 border-yellow-300 text-yellow-800',
        message: 'Schedule a consultation soon to discuss your symptoms.'
      };
    } else {
      return {
        level: 'ROUTINE',
        color: 'bg-blue-100 border-blue-300 text-blue-800',
        message: 'Consider a regular check-up to maintain your health.'
      };
    }
  };

  const urgency = getUrgencyLevel();

  // Filter and sort schedules by recommended specialization
  const prioritizedSchedules = [...schedules].sort((a, b) => {
    const aMatch = a.doctor?.specialization?.toLowerCase().includes(recommendedSpec.toLowerCase());
    const bMatch = b.doctor?.specialization?.toLowerCase().includes(recommendedSpec.toLowerCase());
    if (aMatch && !bMatch) return -1;
    if (!aMatch && bMatch) return 1;
    return 0;
  });

  return (
    <Card className="border-dlsu-green/30 bg-gradient-to-br from-green-50 to-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-dlsu-green">
          <Stethoscope className="w-5 h-5" />
          Next Clinical Action
        </CardTitle>
        <p className="text-sm text-gray-600">
          AI recommendations guide your care, but a doctor makes the final diagnosis
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Urgency Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg border-2 ${urgency.color}`}
        >
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm mb-1">{urgency.level}</p>
              <p className="text-sm">{urgency.message}</p>
            </div>
          </div>
        </motion.div>

        {/* Recommended Specialization */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-dlsu-green" />
            Recommended Specialist
          </h4>
          <div className="flex items-center gap-2">
            <Badge className="bg-dlsu-green text-white">
              {recommendedSpec}
            </Badge>
            <p className="text-xs text-gray-500">
              Based on your symptoms and vital signs
            </p>
          </div>
        </div>

        {/* Available Schedules */}
        <div>
          <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-dlsu-green" />
            Available Doctor Schedules
          </h4>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dlsu-green"></div>
            </div>
          ) : prioritizedSchedules.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No schedules available in your barangay</p>
              <p className="text-xs mt-1">Please contact your local health center</p>
            </div>
          ) : (
            <div className="space-y-2">
              {prioritizedSchedules.map((schedule, index) => {
                const isRecommended = schedule.doctor?.specialization
                  ?.toLowerCase()
                  .includes(recommendedSpec.toLowerCase());
                const isSelected = selectedSchedule === schedule.schedule_id;

                return (
                  <motion.div
                    key={schedule.schedule_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      className={`w-full justify-start h-auto p-4 ${
                        isSelected
                          ? 'bg-dlsu-green hover:bg-dlsu-green-dark text-white'
                          : 'hover:bg-green-50'
                      } ${isRecommended ? 'border-dlsu-green border-2' : ''}`}
                      onClick={() => handleScheduleClick(schedule)}
                    >
                      <div className="flex-1 text-left space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-semibold text-sm">
                              {schedule.doctor?.staff_name || 'Doctor'}
                            </p>
                            <p className={`text-xs ${isSelected ? 'text-green-100' : 'text-gray-600'}`}>
                              {schedule.doctor?.specialization || 'General Practice'}
                            </p>
                          </div>
                          {isRecommended && !isSelected && (
                            <Badge className="bg-dlsu-green text-white text-xs">
                              Recommended
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {schedule.day_of_week}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {schedule.start_time.slice(0, 5)} - {schedule.end_time.slice(0, 5)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {schedule.barangay_name}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 flex-shrink-0" />
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Important Note */}
        <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>Important:</strong> AI recommendations are for guidance only.
            A licensed doctor will review your case and provide a final diagnosis and treatment plan.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
