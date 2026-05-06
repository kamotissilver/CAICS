import { useState, useEffect } from 'react';
import { Calendar, Clock, User, AlertCircle, CheckCircle, MapPin, FileText, Stethoscope } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { supabase } from '../utils/supabase/client';
import { motion } from 'motion/react';

interface ConsultationWithDetails {
  consultation_id: number;
  status: string;
  requested_at: string;
  reviewed_at: string | null;
  completed_at: string | null;
  doctor_name: string;
  doctor_specialization: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  barangay_name: string;
  ai_risk_score: number | null;
  ai_recommendation: string | null;
  reported_symptoms: string;
  diagnosis?: {
    diag_id: number;
    prognosis: string;
    treatment_plan: string;
    validation_status: string;
    timestamp: string;
  };
}

interface PatientConsultationsProps {
  patientId: number;
}

export function PatientConsultations({ patientId }: PatientConsultationsProps) {
  const [consultations, setConsultations] = useState<ConsultationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConsultations();
  }, [patientId]);

  const loadConsultations = async () => {
    try {
      setLoading(true);

      // Get consultations for this patient
      const { data, error } = await supabase
        .from('doctor_consultations')
        .select(`
          consultation_id,
          assessment_id,
          status,
          requested_at,
          reviewed_at,
          completed_at,
          assessments (
            patient_id,
            ai_risk_score,
            ai_recommendation,
            reported_symptoms
          ),
          doctors (
            specialization,
            staffs (
              staff_name
            )
          ),
          schedules (
            day_of_week,
            start_time,
            end_time,
            barangays (
              barangay_name
            )
          )
        `)
        .eq('assessments.patient_id', patientId)
        .order('requested_at', { ascending: false });

      if (error) throw error;

      // Get diagnoses for these consultations
      const assessmentIds = (data || []).map(c => c.assessment_id);
      let diagnoses: any[] = [];

      if (assessmentIds.length > 0) {
        const { data: diagData, error: diagError } = await supabase
          .from('diagnosis')
          .select('*')
          .in('assessment_id', assessmentIds);

        if (!diagError) {
          diagnoses = diagData || [];
        }
      }

      const formatted: ConsultationWithDetails[] = (data || [])
        .filter(c => c.assessments?.patient_id === patientId)
        .map(c => {
          const diagnosis = diagnoses.find(d => d.assessment_id === c.assessment_id);
          return {
            consultation_id: c.consultation_id,
            status: c.status,
            requested_at: c.requested_at,
            reviewed_at: c.reviewed_at,
            completed_at: c.completed_at,
            doctor_name: c.doctors?.staffs?.staff_name || 'Doctor',
            doctor_specialization: c.doctors?.specialization || '',
            day_of_week: c.schedules?.day_of_week || '',
            start_time: c.schedules?.start_time || '',
            end_time: c.schedules?.end_time || '',
            barangay_name: c.schedules?.barangays?.barangay_name || '',
            ai_risk_score: c.assessments?.ai_risk_score || null,
            ai_recommendation: c.assessments?.ai_recommendation || null,
            reported_symptoms: c.assessments?.reported_symptoms || '',
            diagnosis: diagnosis ? {
              diag_id: diagnosis.diag_id,
              prognosis: diagnosis.prognosis,
              treatment_plan: diagnosis.treatment_plan,
              validation_status: diagnosis.validation_status,
              timestamp: diagnosis.timestamp
            } : undefined
          };
        });

      setConsultations(formatted);
    } catch (error: any) {
      console.error('Error loading consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return <Badge className="bg-yellow-100 text-yellow-800">⏳ Pending</Badge>;
      case 'In Review':
        return <Badge className="bg-blue-100 text-blue-800">👨‍⚕️ In Review</Badge>;
      case 'Completed':
        return <Badge className="bg-green-100 text-green-800">✅ Completed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getRiskBadge = (score: number | null) => {
    if (score === null) return null;

    if (score >= 60) {
      return <Badge className="bg-red-100 text-red-800">High Risk</Badge>;
    } else if (score >= 30) {
      return <Badge className="bg-yellow-100 text-yellow-800">Moderate Risk</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">Low Risk</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dlsu-green"></div>
      </div>
    );
  }

  if (consultations.length === 0) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-12 text-center">
          <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No Consultations Yet</h3>
          <p className="text-sm text-gray-500">
            Schedule a consultation from the Home tab after completing an assessment.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-dlsu-green flex items-center gap-2">
          <Calendar className="w-6 h-6" />
          My Consultations
        </h2>
        <p className="text-sm text-gray-500">Track your scheduled doctor consultations</p>
      </div>

      {consultations.map((consultation, index) => (
        <motion.div
          key={consultation.consultation_id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-dlsu-green/20 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="w-5 h-5 text-dlsu-green" />
                    {consultation.doctor_name}
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{consultation.doctor_specialization}</p>
                </div>
                {getStatusBadge(consultation.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Schedule Info */}
              <div className="bg-blue-50 p-3 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">{consultation.day_of_week}</span>
                  <Clock className="w-4 h-4 text-blue-600 ml-2" />
                  <span>
                    {consultation.start_time.slice(0, 5)} - {consultation.end_time.slice(0, 5)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>{consultation.barangay_name}</span>
                </div>
              </div>

              {/* AI Risk Assessment */}
              <div className="border-t pt-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-purple-600" />
                    AI Health Assessment
                  </h4>
                  {getRiskBadge(consultation.ai_risk_score)}
                </div>
                {consultation.reported_symptoms && (
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Symptoms:</strong> {consultation.reported_symptoms}
                  </p>
                )}
                {consultation.ai_recommendation && (
                  <p className="text-xs text-gray-500 bg-purple-50 p-2 rounded">
                    {consultation.ai_recommendation}
                  </p>
                )}
              </div>

              {/* Diagnosis (if completed) */}
              {consultation.diagnosis && (
                <div className="border-t pt-3 bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Stethoscope className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-green-900">Doctor's Diagnosis</h4>
                    <Badge className="bg-green-600 text-white ml-auto">
                      {consultation.diagnosis.validation_status}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-green-800 mb-1">Prognosis:</p>
                      <p className="text-sm text-gray-700">{consultation.diagnosis.prognosis}</p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-green-800 mb-1">Treatment Plan:</p>
                      <p className="text-sm text-gray-700">{consultation.diagnosis.treatment_plan}</p>
                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      Diagnosed on: {new Date(consultation.diagnosis.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Pending/In Review Status */}
              {!consultation.diagnosis && consultation.status === 'Pending' && (
                <div className="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-800">
                  ⏳ Your consultation request is pending. The doctor will review your case soon.
                </div>
              )}

              {!consultation.diagnosis && consultation.status === 'In Review' && (
                <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                  👨‍⚕️ The doctor is currently reviewing your case.
                </div>
              )}

              {/* Requested Date */}
              <p className="text-xs text-gray-400 mt-2">
                Requested: {new Date(consultation.requested_at).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
