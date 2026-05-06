import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Heart, Droplet, Thermometer, Activity, FileText, Stethoscope, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { getStaff } from '../utils/staffData';

interface VitalSignsInput {
  heartRate: string;
  spo2: string;
  temperature: string;
  systolic: string;
  diastolic: string;
  chiefComplaint: string;
  otherSymptoms: string;
  staffId: string;
}

interface ManualVitalsInputProps {
  onSubmit: (vitals: VitalSignsInput) => void;
}

export function ManualVitalsInput({ onSubmit }: ManualVitalsInputProps) {
  const staff = getStaff();

  const [vitals, setVitals] = useState<VitalSignsInput>({
    heartRate: '',
    spo2: '',
    temperature: '',
    systolic: '',
    diastolic: '',
    chiefComplaint: '',
    otherSymptoms: '',
    staffId: ''
  });

  const handleChange = (field: keyof VitalSignsInput, value: string) => {
    setVitals(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that at least one field is filled
    const hasData = Object.values(vitals).some(v => v !== '');
    
    if (!hasData) {
      toast.error('Please enter at least one vital sign');
      return;
    }

    onSubmit(vitals);
    toast.success('Vital signs recorded successfully');
    
    // Reset form
    setVitals({
      heartRate: '',
      spo2: '',
      temperature: '',
      systolic: '',
      diastolic: '',
      chiefComplaint: '',
      otherSymptoms: '',
      staffId: ''
    });
  };

  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-600" />
          Manual Input
        </CardTitle>
        <p className="text-sm text-gray-500">Enter vital signs manually</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Heart Rate */}
          <div>
            <Label htmlFor="heartRate" className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500" />
              Heart Rate (bpm)
            </Label>
            <Input
              id="heartRate"
              type="number"
              placeholder="e.g., 72"
              value={vitals.heartRate}
              onChange={(e) => handleChange('heartRate', e.target.value)}
              min="40"
              max="200"
              className="mt-1"
            />
          </div>

          {/* SpO2 */}
          <div>
            <Label htmlFor="spo2" className="flex items-center gap-2">
              <Droplet className="w-4 h-4 text-blue-500" />
              Blood Oxygen - SpO2 (%)
            </Label>
            <Input
              id="spo2"
              type="number"
              placeholder="e.g., 98"
              value={vitals.spo2}
              onChange={(e) => handleChange('spo2', e.target.value)}
              min="70"
              max="100"
              className="mt-1"
            />
          </div>

          {/* Temperature */}
          <div>
            <Label htmlFor="temperature" className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-orange-500" />
              Body Temperature (°C)
            </Label>
            <Input
              id="temperature"
              type="number"
              step="0.1"
              placeholder="e.g., 36.8"
              value={vitals.temperature}
              onChange={(e) => handleChange('temperature', e.target.value)}
              min="35"
              max="42"
              className="mt-1"
            />
          </div>

          {/* Blood Pressure */}
          <div>
            <Label className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" />
              Blood Pressure (mmHg)
            </Label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <Input
                  id="systolic"
                  type="number"
                  placeholder="Systolic (120)"
                  value={vitals.systolic}
                  onChange={(e) => handleChange('systolic', e.target.value)}
                  min="80"
                  max="200"
                />
                <p className="text-xs text-gray-500 mt-1">Systolic</p>
              </div>
              <div>
                <Input
                  id="diastolic"
                  type="number"
                  placeholder="Diastolic (80)"
                  value={vitals.diastolic}
                  onChange={(e) => handleChange('diastolic', e.target.value)}
                  min="50"
                  max="130"
                />
                <p className="text-xs text-gray-500 mt-1">Diastolic</p>
              </div>
            </div>
          </div>

          {/* Chief Complaint */}
          <div>
            <Label htmlFor="chiefComplaint" className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-500" />
              Chief Complaint
            </Label>
            <Textarea
              id="chiefComplaint"
              placeholder="Enter the chief complaint"
              value={vitals.chiefComplaint}
              onChange={(e) => handleChange('chiefComplaint', e.target.value)}
              className="mt-1"
            />
          </div>

          {/* Other Symptoms */}
          <div>
            <Label htmlFor="otherSymptoms" className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-gray-500" />
              Other Symptoms
            </Label>
            <Textarea
              id="otherSymptoms"
              placeholder="Enter any other symptoms"
              value={vitals.otherSymptoms}
              onChange={(e) => handleChange('otherSymptoms', e.target.value)}
              className="mt-1"
            />
          </div>

          {/* Staff/Healthcare Worker */}
          <div>
            <Label htmlFor="staffId" className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-gray-500" />
              Recorded By (Optional)
            </Label>
            <Select value={vitals.staffId} onValueChange={(value) => handleChange('staffId', value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select healthcare worker" />
              </SelectTrigger>
              <SelectContent>
                {staff.map((member) => (
                  <SelectItem key={member.staff_id} value={member.staff_id}>
                    {member.staff_name} - {member.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full">
            Save Vital Signs
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}