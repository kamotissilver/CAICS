import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { UserCheck, FileText, ClipboardList, Clock } from 'lucide-react';
import type { Diagnosis } from '../types/database';
import { getStaffById } from '../utils/staffData';

interface DiagnosisCardProps {
  diagnosis: Diagnosis;
}

export function DiagnosisCard({ diagnosis }: DiagnosisCardProps) {
  const staff = diagnosis.staff_id ? getStaffById(diagnosis.staff_id) : null;

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'Validated':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Modified':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pending':
      default:
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    }
  };

  return (
    <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="w-5 h-5 text-purple-600" />
            Medical Diagnosis
          </CardTitle>
          {diagnosis.validation_status && (
            <Badge variant="outline" className={getStatusColor(diagnosis.validation_status)}>
              {diagnosis.validation_status}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {staff && (
          <div className="flex items-center gap-2 text-sm bg-white rounded-lg p-3 border border-gray-200">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <div>
              <p className="font-medium">{staff.staff_name}</p>
              <p className="text-xs text-gray-500">{staff.role} • {staff.credentials}</p>
            </div>
          </div>
        )}

        {diagnosis.prognosis && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-gray-500" />
              <p className="text-sm font-medium text-gray-700">Prognosis</p>
            </div>
            <p className="text-sm bg-white rounded-lg p-3 border border-gray-200">
              {diagnosis.prognosis}
            </p>
          </div>
        )}

        {diagnosis.treatment_plan && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ClipboardList className="w-4 h-4 text-gray-500" />
              <p className="text-sm font-medium text-gray-700">Treatment Plan</p>
            </div>
            <p className="text-sm bg-white rounded-lg p-3 border border-gray-200">
              {diagnosis.treatment_plan}
            </p>
          </div>
        )}

        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          {new Date(diagnosis.timestamp).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}
