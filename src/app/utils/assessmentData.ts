// Assessment and AI analysis data management (aligned with Supabase INT4 schema)
import { supabase } from './supabase/client';
import type { Assessment, Diagnosis } from '../types/database';

// ID counter management
let assessmentIdCounter = 1;
let diagnosisIdCounter = 1;

const getNextAssessmentId = (): number => {
  const stored = localStorage.getItem('assessmentIdCounter');
  if (stored) {
    assessmentIdCounter = parseInt(stored);
  }
  const nextId = assessmentIdCounter++;
  localStorage.setItem('assessmentIdCounter', assessmentIdCounter.toString());
  return nextId;
};

const getNextDiagnosisId = (): number => {
  const stored = localStorage.getItem('diagnosisIdCounter');
  if (stored) {
    diagnosisIdCounter = parseInt(stored);
  }
  const nextId = diagnosisIdCounter++;
  localStorage.setItem('diagnosisIdCounter', diagnosisIdCounter.toString());
  return nextId;
};

export const getAssessments = (): Assessment[] => {
  const stored = localStorage.getItem('assessments');
  return stored ? JSON.parse(stored) : [];
};

export const saveAssessment = async (
  patientId: number | string,
  vitals: { heartRate?: number; spo2?: number; temperature?: number; systolic?: number; diastolic?: number },
  reportedSymptoms: string,
  scheduleId?: number
): Promise<Assessment> => {
  const pid = typeof patientId === 'string' ? parseInt(patientId) : patientId;

  // Calculate AI risk score
  const aiRiskScore = calculateRiskScore(vitals);
  const aiRecommendation = generateRecommendation(aiRiskScore, vitals);

  // Get the latest vital_id from vital_signs table
  const { data: latestVital } = await supabase
    .from('vital_signs')
    .select('vital_id')
    .order('timestamp', { ascending: false })
    .limit(1)
    .single();

  const vitalId = latestVital?.vital_id || 1;

  const { data, error } = await supabase
    .from('assessments')
    .insert({
      patient_id: pid,
      vital_id: vitalId,
      schedule_id: scheduleId || 1, // Default to schedule 1 if not provided
      reported_symptoms: reportedSymptoms,
      ai_risk_score: aiRiskScore,
      ai_recommendation: aiRecommendation,
      timestamp: new Date().toISOString() // Include timestamp until database default is configured
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving assessment:', error);
    throw new Error('Failed to save assessment: ' + error.message);
  }

  const newAssessment: Assessment = {
    assessment_id: data.assessment_id,
    patient_id: data.patient_id,
    vital_id: data.vital_id,
    schedule_id: data.schedule_id,
    reported_symptoms: data.reported_symptoms,
    ai_risk_score: data.ai_risk_score,
    ai_recommendation: data.ai_recommendation,
    timestamp: data.timestamp
  };

  return newAssessment;
};

export const getPatientAssessments = (patientId: number | string): Assessment[] => {
  const assessments = getAssessments();
  const pid = typeof patientId === 'string' ? parseInt(patientId) : patientId;
  return assessments
    .filter(a => a.patient_id === pid)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getAssessmentById = (assessmentId: number): Assessment | null => {
  const assessments = getAssessments();
  return assessments.find(a => a.assessment_id === assessmentId) || null;
};

export const getDiagnoses = (): Diagnosis[] => {
  const stored = localStorage.getItem('diagnoses');
  return stored ? JSON.parse(stored) : [];
};

export const saveDiagnosis = (
  assessmentId: number,
  doctorId: number,
  prognosis: string,
  treatmentPlan: string,
  validationStatus: string = 'Pending'
): Diagnosis => {
  const diagnoses = getDiagnoses();

  const newDiagnosis: Diagnosis = {
    diag_id: getNextDiagnosisId(),
    assessment_id: assessmentId,
    doctor_id: doctorId,
    prognosis,
    treatment_plan: treatmentPlan,
    validation_status: validationStatus,
    timestamp: new Date().toISOString()
  };

  diagnoses.push(newDiagnosis);
  localStorage.setItem('diagnoses', JSON.stringify(diagnoses));

  return newDiagnosis;
};

export const getDiagnosisByAssessmentId = (assessmentId: number): Diagnosis | null => {
  const diagnoses = getDiagnoses();
  return diagnoses.find(d => d.assessment_id === assessmentId) || null;
};

// Calculate AI risk score based on vital signs
export const calculateRiskScore = (vitals: {
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
}): number => {
  let riskScore = 0;
  let factorsChecked = 0;

  // Heart Rate scoring
  if (vitals.heartRate !== undefined) {
    factorsChecked++;
    if (vitals.heartRate < 60 || vitals.heartRate > 100) {
      if (vitals.heartRate < 50 || vitals.heartRate > 120) {
        riskScore += 30; // Critical
      } else {
        riskScore += 15; // Warning
      }
    }
  }

  // SpO2 scoring
  if (vitals.spo2 !== undefined) {
    factorsChecked++;
    if (vitals.spo2 < 95) {
      if (vitals.spo2 < 90) {
        riskScore += 40; // Critical
      } else {
        riskScore += 20; // Warning
      }
    }
  }

  // Temperature scoring
  if (vitals.temperature !== undefined) {
    factorsChecked++;
    if (vitals.temperature < 36.1 || vitals.temperature > 37.2) {
      if (vitals.temperature < 35.5 || vitals.temperature > 38.0) {
        riskScore += 25; // Critical
      } else {
        riskScore += 12; // Warning
      }
    }
  }

  // Blood Pressure scoring
  if (vitals.systolic !== undefined && vitals.diastolic !== undefined) {
    factorsChecked++;
    if (vitals.systolic > 130 || vitals.diastolic > 85) {
      if (vitals.systolic > 140 || vitals.diastolic > 90) {
        riskScore += 30; // Critical
      } else {
        riskScore += 15; // Warning
      }
    } else if (vitals.systolic < 110 || vitals.diastolic < 70) {
      riskScore += 20; // Low BP warning
    }
  }

  // Normalize to 0-100 scale
  return factorsChecked > 0 ? Math.min(100, riskScore) : 0;
};

// Generate AI recommendation based on risk score and vitals
const generateRecommendation = (riskScore: number, vitals: {
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
}): string => {
  const recommendations: string[] = [];

  if (riskScore >= 60) {
    recommendations.push("⚠️ HIGH RISK: Immediate medical attention recommended.");
  } else if (riskScore >= 30) {
    recommendations.push("⚡ MODERATE RISK: Schedule a consultation with a doctor soon.");
  } else {
    recommendations.push("✅ LOW RISK: Vital signs appear normal.");
  }

  // Specific recommendations based on vitals
  if (vitals.heartRate && (vitals.heartRate < 60 || vitals.heartRate > 100)) {
    recommendations.push("Monitor heart rate closely.");
  }

  if (vitals.spo2 && vitals.spo2 < 95) {
    recommendations.push("Ensure proper ventilation and consider oxygen therapy.");
  }

  if (vitals.temperature && vitals.temperature > 37.5) {
    recommendations.push("Stay hydrated and rest. Monitor for fever progression.");
  }

  if (vitals.systolic && vitals.diastolic && (vitals.systolic > 130 || vitals.diastolic > 85)) {
    recommendations.push("Reduce sodium intake and manage stress levels.");
  }

  return recommendations.join(" ");
};
