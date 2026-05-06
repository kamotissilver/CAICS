import { useState, useEffect } from 'react';
import { Users, ClipboardList, LogOut, AlertCircle, CheckCircle, Clock, Stethoscope, Activity } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import type { User } from '../../types/auth';
import { supabase } from '../../utils/supabase/client';

interface VitalSigns {
  bp_systolic: number;
  bp_diastolic: number;
  heart_rate: number;
  temp: number;
  oxygen_sat: number;
}

interface Consultation {
  consultation_id: number;
  assessment_id: number;
  status: string;
  requested_at: string;
  reviewed_at: string | null;
  patient_id: number;
  patient_name: string;
  patient_phone: string;
  patient_gender: string;
  patient_dob: string;
  ai_risk_score: number | null;
  ai_recommendation: string | null;
  reported_symptoms: string;
  barangay_name: string;
  day_of_week: string;
  start_time: string;
  vital_signs: VitalSigns | null;
}

interface DoctorDashboardProps {
  doctor: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout?: () => void;
}

export function DoctorDashboard({ doctor, activeTab, onTabChange, onLogout }: DoctorDashboardProps) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [diagnosis, setDiagnosis] = useState({
    prognosis: '',
    treatmentPlan: '',
    validationStatus: 'Confirmed'
  });

  useEffect(() => {
    if (doctor.doctor_id) {
      loadConsultations();
    }
  }, [doctor.doctor_id, activeTab]);

  const loadConsultations = async () => {
    if (!doctor.doctor_id) {
      toast.error('Doctor ID not found. Please log in again.');
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('doctor_consultations')
        .select(`
          consultation_id,
          assessment_id,
          status,
          requested_at,
          reviewed_at,
          assessments (
            ai_risk_score,
            ai_recommendation,
            reported_symptoms,
            patient_id,
            vital_id,
            patients (
              first_name,
              last_name,
              phone,
              gender,
              birth_date
            ),
            vital_signs (
              bp_systolic,
              bp_diastolic,
              heart_rate,
              temp,
              oxygen_sat
            )
          ),
          schedules (
            day_of_week,
            start_time,
            barangays (
              barangay_name
            )
          )
        `)
        .eq('doctor_id', doctor.doctor_id)
        .order('status', { ascending: true })
        .order('requested_at', { ascending: false });

      if (error) throw error;

      const formatted: Consultation[] = (data || []).map(c => ({
        consultation_id: c.consultation_id,
        assessment_id: c.assessment_id,
        status: c.status,
        requested_at: c.requested_at,
        reviewed_at: c.reviewed_at,
        patient_id: c.assessments?.patient_id || 0,
        patient_name: `${c.assessments?.patients?.first_name || ''} ${c.assessments?.patients?.last_name || ''}`.trim(),
        patient_phone: c.assessments?.patients?.phone || '',
        patient_gender: c.assessments?.patients?.gender || '',
        patient_dob: c.assessments?.patients?.birth_date || '',
        ai_risk_score: c.assessments?.ai_risk_score || null,
        ai_recommendation: c.assessments?.ai_recommendation || null,
        reported_symptoms: c.assessments?.reported_symptoms || '',
        barangay_name: c.schedules?.barangays?.barangay_name || '',
        day_of_week: c.schedules?.day_of_week || '',
        start_time: c.schedules?.start_time || '',
        vital_signs: c.assessments?.vital_signs || null
      }));

      setConsultations(formatted);
    } catch (error: any) {
      console.error('Error loading consultations:', error);
      toast.error('Failed to load consultations');
    } finally {
      setLoading(false);
    }
  };

  const handleStartReview = async (consultation: Consultation) => {
    try {
      const { error } = await supabase
        .from('doctor_consultations')
        .update({
          status: 'In Review',
          reviewed_at: new Date().toISOString()
        })
        .eq('consultation_id', consultation.consultation_id);

      if (error) throw error;

      setSelectedConsultation({ ...consultation, status: 'In Review' });
      onTabChange('review');
      toast.success('Started reviewing patient case');
      await loadConsultations();
    } catch (error: any) {
      console.error('Error starting review:', error);
      toast.error('Failed to start review');
    }
  };

  const handleSubmitDiagnosis = async () => {
    if (!selectedConsultation) return;

    if (!diagnosis.prognosis.trim() || !diagnosis.treatmentPlan.trim()) {
      toast.error('Please fill in both prognosis and treatment plan');
      return;
    }

    try {
      setSubmitting(true);

      // Insert diagnosis
      const { error: diagError } = await supabase
        .from('diagnosis')
        .insert({
          assessment_id: selectedConsultation.assessment_id,
          doctor_id: doctor.doctor_id,
          prognosis: diagnosis.prognosis,
          treatment_plan: diagnosis.treatmentPlan,
          validation_status: diagnosis.validationStatus,
          timestamp: new Date().toISOString()
        });

      if (diagError) throw diagError;

      // Update consultation status to Completed
      const { error: updateError } = await supabase
        .from('doctor_consultations')
        .update({
          status: 'Completed',
          completed_at: new Date().toISOString()
        })
        .eq('consultation_id', selectedConsultation.consultation_id);

      if (updateError) throw updateError;

      toast.success('Diagnosis submitted successfully!');

      // Reset form
      setDiagnosis({
        prognosis: '',
        treatmentPlan: '',
        validationStatus: 'Confirmed'
      });
      setSelectedConsultation(null);
      onTabChange('consultations');
      await loadConsultations();
    } catch (error: any) {
      console.error('Error submitting diagnosis:', error);
      toast.error('Failed to submit diagnosis: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredConsultations = consultations.filter(c =>
    c.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.patient_phone.includes(searchQuery) ||
    c.reported_symptoms.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return <Badge className="bg-yellow-500 text-white">⏳ Pending</Badge>;
      case 'In Review':
        return <Badge className="bg-blue-500 text-white">👨‍⚕️ In Review</Badge>;
      case 'Completed':
        return <Badge className="bg-green-500 text-white">✅ Completed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getRiskBadge = (score: number | null) => {
    if (score === null) return null;
    if (score >= 60) {
      return <Badge className="bg-red-100 text-red-800">High Risk ({score})</Badge>;
    } else if (score >= 30) {
      return <Badge className="bg-yellow-100 text-yellow-800">Moderate Risk ({score})</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">Low Risk ({score})</Badge>;
    }
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="space-y-6">
      {/* CONSULTATIONS TAB */}
      {activeTab === 'consultations' && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-dlsu-green flex items-center gap-2">
                <ClipboardList className="w-6 h-6" />
                Patient Queue
              </h2>
              <p className="text-sm text-gray-500">Review and diagnose patient consultations</p>
            </div>
            <Badge className="bg-medical-blue text-white text-lg px-4 py-2">
              {consultations.length} Cases
            </Badge>
          </div>

          {/* Search */}
          <Input
            placeholder="Search by name, phone, or symptoms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dlsu-green"></div>
            </div>
          ) : filteredConsultations.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-gray-500">No consultations found</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredConsultations.map((consultation) => (
                <Card
                  key={consultation.consultation_id}
                  className="cursor-pointer hover:shadow-lg transition-all border-l-4"
                  style={{
                    borderLeftColor:
                      consultation.status === 'Pending' ? '#EAB308' :
                      consultation.status === 'In Review' ? '#3B82F6' :
                      '#10B981'
                  }}
                  onClick={() => {
                    setSelectedConsultation(consultation);
                    onTabChange('review');
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg text-dlsu-green">
                            {consultation.patient_name}
                          </h3>
                          {getStatusBadge(consultation.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{consultation.patient_gender}</span>
                          <span>{calculateAge(consultation.patient_dob)} years old</span>
                          <span>{consultation.patient_phone}</span>
                        </div>
                      </div>
                      {getRiskBadge(consultation.ai_risk_score)}
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg mb-2">
                      <p className="text-sm"><strong>Symptoms:</strong> {consultation.reported_symptoms}</p>
                    </div>

                    {consultation.vital_signs && (
                      <div className="grid grid-cols-5 gap-2 text-xs">
                        <div className="bg-red-50 p-2 rounded text-center">
                          <div className="font-semibold">{consultation.vital_signs.bp_systolic}/{consultation.vital_signs.bp_diastolic}</div>
                          <div className="text-gray-500">BP</div>
                        </div>
                        <div className="bg-pink-50 p-2 rounded text-center">
                          <div className="font-semibold">{consultation.vital_signs.heart_rate}</div>
                          <div className="text-gray-500">HR</div>
                        </div>
                        <div className="bg-orange-50 p-2 rounded text-center">
                          <div className="font-semibold">{consultation.vital_signs.temp}°C</div>
                          <div className="text-gray-500">Temp</div>
                        </div>
                        <div className="bg-blue-50 p-2 rounded text-center">
                          <div className="font-semibold">{consultation.vital_signs.oxygen_sat}%</div>
                          <div className="text-gray-500">SpO2</div>
                        </div>
                        <div className="bg-gray-100 p-2 rounded text-center">
                          <div className="font-semibold text-xs">{new Date(consultation.requested_at).toLocaleDateString()}</div>
                          <div className="text-gray-500">Requested</div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* REVIEW TAB */}
      {activeTab === 'review' && selectedConsultation && (
        <>
          <Button
            variant="outline"
            onClick={() => {
              setSelectedConsultation(null);
              setDiagnosis({ prognosis: '', treatmentPlan: '', validationStatus: 'Confirmed' });
              onTabChange('consultations');
            }}
            className="mb-4"
          >
            ← Back to Queue
          </Button>

          <div className="space-y-4">
            {/* Patient Info Card */}
            <Card className="border-dlsu-green">
              <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Patient Information
                  </span>
                  {getStatusBadge(selectedConsultation.status)}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-semibold">{selectedConsultation.patient_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Age / Gender</p>
                    <p className="font-semibold">{calculateAge(selectedConsultation.patient_dob)} years / {selectedConsultation.patient_gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-semibold">{selectedConsultation.patient_phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Barangay</p>
                    <p className="font-semibold">{selectedConsultation.barangay_name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vital Signs */}
            {selectedConsultation.vital_signs && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-red-600" />
                    Vital Signs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Blood Pressure</p>
                      <p className="text-2xl font-bold text-red-700">
                        {selectedConsultation.vital_signs.bp_systolic}/{selectedConsultation.vital_signs.bp_diastolic}
                      </p>
                      <p className="text-xs text-gray-500">mmHg</p>
                    </div>
                    <div className="bg-pink-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Heart Rate</p>
                      <p className="text-2xl font-bold text-pink-700">
                        {selectedConsultation.vital_signs.heart_rate}
                      </p>
                      <p className="text-xs text-gray-500">bpm</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Temperature</p>
                      <p className="text-2xl font-bold text-orange-700">
                        {selectedConsultation.vital_signs.temp}
                      </p>
                      <p className="text-xs text-gray-500">°C</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Oxygen</p>
                      <p className="text-2xl font-bold text-blue-700">
                        {selectedConsultation.vital_signs.oxygen_sat}
                      </p>
                      <p className="text-xs text-gray-500">% SpO2</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Assessment */}
            <Card className="border-purple-200">
              <CardHeader className="bg-purple-50">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-purple-600" />
                    AI Health Assessment
                  </span>
                  {getRiskBadge(selectedConsultation.ai_risk_score)}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Reported Symptoms:</p>
                    <p className="text-gray-900">{selectedConsultation.reported_symptoms}</p>
                  </div>
                  {selectedConsultation.ai_recommendation && (
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-purple-900 mb-1">AI Recommendation:</p>
                      <p className="text-sm text-purple-800">{selectedConsultation.ai_recommendation}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Diagnosis Form */}
            <Card className="border-green-200">
              <CardHeader className="bg-green-50">
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-green-600" />
                  Clinical Diagnosis
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label htmlFor="prognosis">Prognosis *</Label>
                  <Textarea
                    id="prognosis"
                    placeholder="Enter your medical prognosis..."
                    value={diagnosis.prognosis}
                    onChange={(e) => setDiagnosis({ ...diagnosis, prognosis: e.target.value })}
                    className="mt-1 h-24"
                    disabled={selectedConsultation.status === 'Completed'}
                  />
                </div>

                <div>
                  <Label htmlFor="treatmentPlan">Treatment Plan *</Label>
                  <Textarea
                    id="treatmentPlan"
                    placeholder="Describe the treatment plan..."
                    value={diagnosis.treatmentPlan}
                    onChange={(e) => setDiagnosis({ ...diagnosis, treatmentPlan: e.target.value })}
                    className="mt-1 h-32"
                    disabled={selectedConsultation.status === 'Completed'}
                  />
                </div>

                {selectedConsultation.status === 'Pending' && (
                  <Button
                    onClick={() => handleStartReview(selectedConsultation)}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Start Review
                  </Button>
                )}

                {selectedConsultation.status === 'In Review' && (
                  <Button
                    onClick={handleSubmitDiagnosis}
                    disabled={submitting}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submit Diagnosis & Complete
                      </>
                    )}
                  </Button>
                )}

                {selectedConsultation.status === 'Completed' && (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg text-center">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="font-semibold text-green-900">Consultation Completed</p>
                    <p className="text-sm text-green-700">Diagnosis has been submitted to the patient</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-6 h-6 text-dlsu-green" />
            <h2 className="text-2xl font-bold text-dlsu-green">Doctor Profile</h2>
          </div>

          <Card className="card-shadow">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Name</span>
                  <span className="font-semibold">{doctor.name}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold">{doctor.email}</span>
                </div>
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600">Role</span>
                  <Badge className="bg-dlsu-green text-white">Doctor</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Doctor ID</span>
                  <span className="font-semibold">
                    {doctor.doctor_id ? String(doctor.doctor_id).padStart(6, '0') : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logout Button */}
          {onLogout && (
            <Button
              onClick={onLogout}
              variant="outline"
              className="w-full mt-4 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>
          )}
        </>
      )}
    </div>
  );
}
