import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Heart, Droplet, Thermometer, Activity, FileText, CheckCircle } from 'lucide-react';
import type { PatientProfile } from '../../utils/storage';

interface AssessmentCreationFlowProps {
  patient: PatientProfile;
  onComplete: (assessmentData: AssessmentData) => void;
  onCancel: () => void;
}

export interface AssessmentData {
  // Step 1: Vital Signs (mandatory, one-to-one with assessment)
  vitalSigns: {
    heartRate: number;
    spo2: number;
    temperature: number;
    systolic: number;
    diastolic: number;
  };
  // Step 2: Symptoms
  reportedSymptoms: string;
  // Step 3: Optional schedule
  scheduleId?: number;
}

export function AssessmentCreationFlow({ patient, onComplete, onCancel }: AssessmentCreationFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // Step 1: Vital Signs (mandatory)
  const [vitals, setVitals] = useState({
    heartRate: '',
    spo2: '',
    temperature: '',
    systolic: '',
    diastolic: '',
  });

  // Step 2: Symptoms
  const [symptoms, setSymptoms] = useState('');

  // Step 3: Schedule (optional)
  const [scheduleId, setScheduleId] = useState<number | undefined>();

  const canProceedFromStep1 = () => {
    return vitals.heartRate && vitals.spo2 && vitals.temperature && vitals.systolic && vitals.diastolic;
  };

  const canProceedFromStep2 = () => {
    return symptoms.trim().length > 0;
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    const assessmentData: AssessmentData = {
      vitalSigns: {
        heartRate: parseFloat(vitals.heartRate),
        spo2: parseFloat(vitals.spo2),
        temperature: parseFloat(vitals.temperature),
        systolic: parseFloat(vitals.systolic),
        diastolic: parseFloat(vitals.diastolic),
      },
      reportedSymptoms: symptoms,
      scheduleId,
    };
    onComplete(assessmentData);
  };

  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-dlsu-green/30">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-dlsu-green">New Assessment</h2>
              <p className="text-sm text-gray-600">Patient: {patient.fullName}</p>
            </div>
            <Badge className="bg-medical-blue text-white">
              Step {currentStep} of {totalSteps}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Step 1: Vital Signs (Mandatory) */}
      {currentStep === 1 && (
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-dlsu-green">
              <Activity className="w-5 h-5" />
              Step 1: Vital Signs (Required)
            </CardTitle>
            <p className="text-sm text-gray-500">
              Each assessment requires one set of vital signs measurements
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Heart Rate */}
            <div>
              <Label htmlFor="heartRate" className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500" />
                Heart Rate (bpm) *
              </Label>
              <Input
                id="heartRate"
                type="number"
                placeholder="e.g., 72"
                value={vitals.heartRate}
                onChange={(e) => setVitals({ ...vitals, heartRate: e.target.value })}
                min="40"
                max="200"
                className="mt-1"
                required
              />
            </div>

            {/* SpO2 */}
            <div>
              <Label htmlFor="spo2" className="flex items-center gap-2">
                <Droplet className="w-4 h-4 text-blue-500" />
                Blood Oxygen - SpO2 (%) *
              </Label>
              <Input
                id="spo2"
                type="number"
                placeholder="e.g., 98"
                value={vitals.spo2}
                onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
                min="70"
                max="100"
                className="mt-1"
                required
              />
            </div>

            {/* Temperature */}
            <div>
              <Label htmlFor="temperature" className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-orange-500" />
                Body Temperature (°C) *
              </Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                placeholder="e.g., 36.8"
                value={vitals.temperature}
                onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
                min="35"
                max="42"
                className="mt-1"
                required
              />
            </div>

            {/* Blood Pressure */}
            <div>
              <Label className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500" />
                Blood Pressure (mmHg) *
              </Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div>
                  <Input
                    type="number"
                    placeholder="Systolic (120)"
                    value={vitals.systolic}
                    onChange={(e) => setVitals({ ...vitals, systolic: e.target.value })}
                    min="80"
                    max="200"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Systolic</p>
                </div>
                <div>
                  <Input
                    type="number"
                    placeholder="Diastolic (80)"
                    value={vitals.diastolic}
                    onChange={(e) => setVitals({ ...vitals, diastolic: e.target.value })}
                    min="50"
                    max="130"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Diastolic</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canProceedFromStep1()}
                className="flex-1 bg-dlsu-green hover:bg-dlsu-green-dark"
              >
                Next: Symptoms →
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Reported Symptoms */}
      {currentStep === 2 && (
        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-dlsu-green">
              <FileText className="w-5 h-5" />
              Step 2: Reported Symptoms (Required)
            </CardTitle>
            <p className="text-sm text-gray-500">
              Describe the patient's current symptoms and chief complaint
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="symptoms">Patient Symptoms *</Label>
              <Textarea
                id="symptoms"
                placeholder="Describe the chief complaint and any other symptoms..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                rows={6}
                className="mt-2"
                required
              />
              <p className="text-xs text-gray-500 mt-2">
                This information will be used for AI risk assessment
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={handleBack} className="flex-1">
                ← Back
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canProceedFromStep2()}
                className="flex-1 bg-dlsu-green hover:bg-dlsu-green-dark"
              >
                Next: Review →
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Submit */}
      {currentStep === 3 && (
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-dlsu-green">
              <CheckCircle className="w-5 h-5" />
              Step 3: Review & Submit
            </CardTitle>
            <p className="text-sm text-gray-500">
              Review the assessment details before submitting
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Patient Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2">Patient</h4>
              <p className="text-sm">{patient.fullName}</p>
              <p className="text-xs text-gray-500">{patient.email}</p>
            </div>

            {/* Vital Signs Review */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-3">Vital Signs</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Heart Rate:</span>
                  <span className="font-semibold ml-2">{vitals.heartRate} bpm</span>
                </div>
                <div>
                  <span className="text-gray-600">SpO2:</span>
                  <span className="font-semibold ml-2">{vitals.spo2}%</span>
                </div>
                <div>
                  <span className="text-gray-600">Temperature:</span>
                  <span className="font-semibold ml-2">{vitals.temperature}°C</span>
                </div>
                <div>
                  <span className="text-gray-600">Blood Pressure:</span>
                  <span className="font-semibold ml-2">{vitals.systolic}/{vitals.diastolic}</span>
                </div>
              </div>
            </div>

            {/* Symptoms Review */}
            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2">Reported Symptoms</h4>
              <p className="text-sm whitespace-pre-wrap">{symptoms}</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                ℹ️ Submitting will create a new Assessment with embedded Vital Signs.
                AI risk analysis will be automatically generated.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={handleBack} className="flex-1">
                ← Back
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-dlsu-green hover:bg-dlsu-green-dark"
              >
                Submit Assessment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
