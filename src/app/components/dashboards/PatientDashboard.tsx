import { useState, useEffect } from 'react';
import { Plus, Activity, Heart, Droplet, Thermometer, TrendingUp, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { MobileVitalCard } from '../MobileVitalCard';
import { TrendChart } from '../TrendChart';
import { AIRecommendations } from '../AIRecommendations';
import { DoctorSchedulingCard } from '../DoctorSchedulingCard';
import { PatientConsultations } from '../PatientConsultations';
import type { PatientProfile, VitalSignsRecord } from '../../utils/storage';
import { getPatientVitalSigns } from '../../utils/storage';
import { getBarangayById } from '../../utils/barangayData';
import { supabase } from '../../utils/supabase/client';
import type { Barangay } from '../../types/database';

interface PatientDashboardProps {
  patient: PatientProfile;
  activeTab: string;
  onAddVitals: () => void;
  onTabChange: (tab: string) => void;
}

export function PatientDashboard({ patient, activeTab, onAddVitals, onTabChange }: PatientDashboardProps) {
  const [vitalSigns, setVitalSigns] = useState({
    heartRate: 72,
    spo2: 98,
    temperature: 36.8,
    systolic: 120,
    diastolic: 80,
  });

  const [historicalData, setHistoricalData] = useState<any>({
    heartRate: [],
    spo2: [],
    temperature: [],
    bloodPressure: [],
  });

  const [barangay, setBarangay] = useState<Barangay | null>(null);
  const [latestAssessmentId, setLatestAssessmentId] = useState<number | null>(null);

  // Load barangay data
  useEffect(() => {
    const loadBarangay = async () => {
      if (patient.barangayId) {
        const data = await getBarangayById(patient.barangayId);
        setBarangay(data);
      }
    };
    loadBarangay();
  }, [patient.barangayId]);

  // Load latest assessment
  useEffect(() => {
    const loadLatestAssessment = async () => {
      const { data, error } = await supabase
        .from('assessments')
        .select('assessment_id')
        .eq('patient_id', patient.id)
        .order('timestamp', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setLatestAssessmentId(data.assessment_id);
      }
    };
    loadLatestAssessment();

    // Refresh when activeTab changes (to update after new assessment)
  }, [patient.id, activeTab]);

  const loadVitalSigns = async () => {
    const records = await getPatientVitalSigns(patient.id, 10);

    if (records.length > 0) {
      const latest = records[0];
      setVitalSigns({
        heartRate: latest.heartRate || 72,
        spo2: latest.spo2 || 98,
        temperature: latest.temperature || 36.8,
        systolic: latest.systolic || 120,
        diastolic: latest.diastolic || 80,
      });

      // Build historical data
      const hrData = records.filter(r => r.heartRate).map(r => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        value: r.heartRate!,
      })).reverse();

      const spo2Data = records.filter(r => r.spo2).map(r => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        value: r.spo2!,
      })).reverse();

      const tempData = records.filter(r => r.temperature).map(r => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        value: r.temperature!,
      })).reverse();

      const bpData = records.filter(r => r.systolic).map(r => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        value: r.systolic!,
      })).reverse();

      setHistoricalData({
        heartRate: hrData,
        spo2: spo2Data,
        temperature: tempData,
        bloodPressure: bpData,
      });
    }
  };

  useEffect(() => {
    loadVitalSigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.id]);

  const getStatus = (type: string): 'normal' | 'warning' | 'critical' => {
    switch (type) {
      case 'heartRate':
        if (vitalSigns.heartRate >= 60 && vitalSigns.heartRate <= 100) return 'normal';
        if (vitalSigns.heartRate > 100 && vitalSigns.heartRate <= 120) return 'warning';
        return 'critical';
      case 'spo2':
        if (vitalSigns.spo2 >= 95) return 'normal';
        if (vitalSigns.spo2 >= 90) return 'warning';
        return 'critical';
      case 'temperature':
        if (vitalSigns.temperature >= 36.1 && vitalSigns.temperature <= 37.2) return 'normal';
        if ((vitalSigns.temperature >= 37.3 && vitalSigns.temperature <= 38.0) ||
            (vitalSigns.temperature >= 35.5 && vitalSigns.temperature < 36.1)) return 'warning';
        return 'critical';
      case 'bp':
        if (vitalSigns.systolic >= 110 && vitalSigns.systolic <= 130 &&
            vitalSigns.diastolic >= 70 && vitalSigns.diastolic <= 85) return 'normal';
        if (vitalSigns.systolic <= 140 && vitalSigns.diastolic <= 90) return 'warning';
        return 'critical';
      default:
        return 'normal';
    }
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getRecommendations = () => {
    const recommendations = [];

    if (
      vitalSigns.heartRate >= 60 && vitalSigns.heartRate <= 100 &&
      vitalSigns.spo2 >= 95 &&
      vitalSigns.temperature >= 36.1 && vitalSigns.temperature <= 37.2 &&
      vitalSigns.systolic >= 110 && vitalSigns.systolic <= 130
    ) {
      recommendations.push({
        type: 'success',
        title: 'All Vital Signs Normal',
        description: 'Your vital signs are within healthy ranges. Continue maintaining your current health routine.',
      });
    }

    if (vitalSigns.heartRate > 90) {
      recommendations.push({
        type: 'info',
        title: 'Elevated Heart Rate',
        description: 'Try deep breathing exercises. Consult a doctor if this persists.',
      });
    }

    if (vitalSigns.spo2 < 95) {
      recommendations.push({
        type: 'warning',
        title: 'Low Oxygen Levels',
        description: 'Ensure proper ventilation. Check with a doctor if symptoms develop.',
      });
    }

    if (vitalSigns.temperature > 37.5) {
      recommendations.push({
        type: 'warning',
        title: 'Temperature Elevated',
        description: 'Stay hydrated and rest. Seek medical attention if it rises above 38°C.',
      });
    }

    if (vitalSigns.systolic > 130 || vitalSigns.diastolic > 85) {
      recommendations.push({
        type: 'info',
        title: 'Monitor Blood Pressure',
        description: 'Reduce sodium intake and manage stress. Regular monitoring recommended.',
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        type: 'info',
        title: 'Maintain Healthy Lifestyle',
        description: 'Continue regular exercise, balanced diet, and adequate sleep.',
      });
    }

    return recommendations;
  };

  const calculateRiskScore = (): number => {
    let riskScore = 0;

    // Heart Rate scoring
    if (vitalSigns.heartRate < 60 || vitalSigns.heartRate > 100) {
      if (vitalSigns.heartRate < 50 || vitalSigns.heartRate > 120) {
        riskScore += 30; // Critical
      } else {
        riskScore += 15; // Warning
      }
    }

    // SpO2 scoring
    if (vitalSigns.spo2 < 95) {
      if (vitalSigns.spo2 < 90) {
        riskScore += 40; // Critical
      } else {
        riskScore += 20; // Warning
      }
    }

    // Temperature scoring
    if (vitalSigns.temperature < 36.1 || vitalSigns.temperature > 37.2) {
      if (vitalSigns.temperature < 35.5 || vitalSigns.temperature > 38.0) {
        riskScore += 25; // Critical
      } else {
        riskScore += 12; // Warning
      }
    }

    // Blood Pressure scoring
    if (vitalSigns.systolic > 130 || vitalSigns.diastolic > 85) {
      if (vitalSigns.systolic > 140 || vitalSigns.diastolic > 90) {
        riskScore += 30; // Critical
      } else {
        riskScore += 15; // Warning
      }
    } else if (vitalSigns.systolic < 110 || vitalSigns.diastolic < 70) {
      riskScore += 20; // Low BP warning
    }

    return Math.min(100, riskScore);
  };

  return (
    <div className="space-y-6">
      {/* HOME TAB */}
      {activeTab === 'home' && (
        <>
          {/* Patient Summary Card */}
          <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-dlsu-green/20 card-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-dlsu-green mb-1">{patient.fullName}</h2>
                  <p className="text-gray-600">
                    {calculateAge(patient.dateOfBirth)} years • {patient.gender}
                  </p>
                  {barangay && (
                    <p className="text-sm text-gray-500 mt-1">
                      📍 {barangay.barangay_name}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">BMI</p>
                  <p className="text-3xl font-bold text-medical-blue">
                    {patient.height && patient.weight
                      ? (parseFloat(patient.weight) / (parseFloat(patient.height) / 100) ** 2).toFixed(1)
                      : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Activity className="w-4 h-4 text-dlsu-green" />
                <span>Patient ID: {String(patient.id).padStart(6, '0')}</span>
              </div>
            </CardContent>
          </Card>

          {/* Primary Action Button */}
          <Button
            onClick={onAddVitals}
            className="w-full h-16 text-lg font-semibold bg-medical-blue hover:bg-medical-blue-dark shadow-lg"
          >
            <Plus className="w-6 h-6 mr-2" />
            Add Vitals
          </Button>

          {/* Quick Vitals Overview */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Heart Rate</p>
                    <p className="text-lg font-bold">{Math.round(vitalSigns.heartRate)} <span className="text-xs font-normal">bpm</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Droplet className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">SpO2</p>
                    <p className="text-lg font-bold">{Math.round(vitalSigns.spo2)} <span className="text-xs font-normal">%</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                    <Thermometer className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Temperature</p>
                    <p className="text-lg font-bold">{vitalSigns.temperature.toFixed(1)} <span className="text-xs font-normal">°C</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Blood Pressure</p>
                    <p className="text-lg font-bold">{Math.round(vitalSigns.systolic)}/{Math.round(vitalSigns.diastolic)} <span className="text-xs font-normal">mmHg</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Health Status */}
          <AIRecommendations recommendations={getRecommendations()} />

          {/* Doctor Scheduling */}
          <DoctorSchedulingCard
            riskScore={calculateRiskScore()}
            symptoms="Recent vital signs assessment"
            patientBarangayId={patient.barangayId}
            assessmentId={latestAssessmentId || undefined}
          />
        </>
      )}

      {/* VITALS TAB */}
      {activeTab === 'vitals' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-dlsu-green">Live Vital Signs</h2>
              <p className="text-sm text-gray-500">Your current health metrics</p>
            </div>
            <Button size="sm" onClick={onAddVitals} className="bg-dlsu-green hover:bg-dlsu-green-dark">
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>

          <div className="space-y-4">
            <MobileVitalCard
              icon={Heart}
              label="Heart Rate"
              value={Math.round(vitalSigns.heartRate)}
              unit="bpm"
              status={getStatus('heartRate')}
              range="60-100 bpm"
            />
            <MobileVitalCard
              icon={Droplet}
              label="Blood Oxygen (SpO2)"
              value={Math.round(vitalSigns.spo2)}
              unit="%"
              status={getStatus('spo2')}
              range="95-100%"
            />
            <MobileVitalCard
              icon={Thermometer}
              label="Body Temperature"
              value={vitalSigns.temperature.toFixed(1)}
              unit="°C"
              status={getStatus('temperature')}
              range="36.1-37.2°C"
            />
            <MobileVitalCard
              icon={Activity}
              label="Blood Pressure"
              value={`${Math.round(vitalSigns.systolic)}/${Math.round(vitalSigns.diastolic)}`}
              unit="mmHg"
              status={getStatus('bp')}
              range="110-130/70-85"
            />
          </div>
        </>
      )}

      {/* TRENDS TAB */}
      {activeTab === 'trends' && (
        <>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-dlsu-green flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Health Trends
            </h2>
            <p className="text-sm text-gray-500">Your vital signs history</p>
          </div>

          <div className="space-y-4">
            <TrendChart
              title="Heart Rate"
              data={historicalData.heartRate}
              color="#EF4444"
              yAxisDomain={[50, 120]}
              compact
            />
            <TrendChart
              title="Blood Oxygen (SpO2)"
              data={historicalData.spo2}
              color="#1E88E5"
              yAxisDomain={[90, 100]}
              compact
            />
            <TrendChart
              title="Temperature"
              data={historicalData.temperature}
              color="#F59E0B"
              yAxisDomain={[35, 39]}
              compact
            />
            <TrendChart
              title="Systolic Blood Pressure"
              data={historicalData.bloodPressure}
              color="#00693E"
              yAxisDomain={[100, 150]}
              compact
            />
          </div>
        </>
      )}

      {/* CONSULTATIONS TAB */}
      {activeTab === 'consultations' && (
        <PatientConsultations patientId={patient.id} />
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-dlsu-green flex items-center gap-2">
              <User className="w-6 h-6" />
              My Profile
            </h2>
            <p className="text-sm text-gray-500">Personal health information</p>
          </div>

          <Card className="card-shadow">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Full Name</span>
                  <span className="font-semibold">{patient.fullName}</span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold">{patient.email}</span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Phone</span>
                  <span className="font-semibold">{patient.phone}</span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Date of Birth</span>
                  <span className="font-semibold">
                    {new Date(patient.dateOfBirth).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Gender</span>
                  <span className="font-semibold">{patient.gender}</span>
                </div>
                {patient.height && (
                  <div className="flex justify-between pb-3 border-b">
                    <span className="text-gray-600">Height</span>
                    <span className="font-semibold">{patient.height} cm</span>
                  </div>
                )}
                {patient.weight && (
                  <div className="flex justify-between pb-3 border-b">
                    <span className="text-gray-600">Weight</span>
                    <span className="font-semibold">{patient.weight} kg</span>
                  </div>
                )}
                {patient.bloodGroup && (
                  <div className="flex justify-between pb-3 border-b">
                    <span className="text-gray-600">Blood Group</span>
                    <span className="font-semibold">{patient.bloodGroup}</span>
                  </div>
                )}
                {barangay && (
                  <div className="flex justify-between pb-3 border-b">
                    <span className="text-gray-600">Barangay</span>
                    <span className="font-semibold">{barangay.barangay_name}</span>
                  </div>
                )}
                {patient.emergencyContact && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Emergency Contact</span>
                    <span className="font-semibold">{patient.emergencyContact}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
