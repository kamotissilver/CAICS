import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { User, Calendar, Ruler, Weight } from 'lucide-react';

interface PatientInfoProps {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  lastCheckup: string;
}

export function PatientInfo({ name, age, gender, height, weight, lastCheckup }: PatientInfoProps) {
  const bmi = (weight / ((height / 100) ** 2)).toFixed(1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5" />
          Patient Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-2xl font-semibold">{name}</p>
            <p className="text-sm text-gray-500">{age} years old • {gender}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Ruler className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Height</p>
                <p className="font-medium">{height} cm</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Weight className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Weight</p>
                <p className="font-medium">{weight} kg</p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500">Body Mass Index (BMI)</p>
            <p className="text-lg font-semibold">{bmi}</p>
            <p className="text-xs text-gray-500 mt-1">
              {parseFloat(bmi) < 18.5 ? 'Underweight' : 
               parseFloat(bmi) < 25 ? 'Normal' : 
               parseFloat(bmi) < 30 ? 'Overweight' : 'Obese'}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>Last checkup: {lastCheckup}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
