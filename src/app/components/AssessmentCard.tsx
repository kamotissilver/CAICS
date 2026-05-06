import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle, AlertTriangle, Brain } from 'lucide-react';
import type { Assessment } from '../types/database';

interface AssessmentCardProps {
  assessment: Assessment;
  showDetails?: boolean;
}

export function AssessmentCard({ assessment, showDetails = false }: AssessmentCardProps) {
  const getRiskLevel = (score: number | null): { label: string; color: string; icon: any } => {
    if (score === null) return { label: 'Not Assessed', color: 'gray', icon: AlertCircle };
    if (score < 30) return { label: 'Low Risk', color: 'green', icon: CheckCircle };
    if (score < 70) return { label: 'Moderate Risk', color: 'yellow', icon: AlertTriangle };
    return { label: 'High Risk', color: 'red', icon: AlertCircle };
  };

  const risk = getRiskLevel(assessment.ai_risk_score);
  const RiskIcon = risk.icon;

  return (
    <Card className="border-l-4" style={{ borderLeftColor: risk.color === 'green' ? '#22c55e' : risk.color === 'yellow' ? '#eab308' : risk.color === 'red' ? '#ef4444' : '#6b7280' }}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Brain className="w-5 h-5 text-purple-600" />
            AI Assessment
          </CardTitle>
          <Badge
            variant="outline"
            className={
              risk.color === 'green' ? 'bg-green-50 text-green-700 border-green-200' :
              risk.color === 'yellow' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
              risk.color === 'red' ? 'bg-red-50 text-red-700 border-red-200' :
              'bg-gray-50 text-gray-700 border-gray-200'
            }
          >
            <RiskIcon className="w-3 h-3 mr-1" />
            {risk.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {assessment.ai_risk_score !== null && (
          <div>
            <p className="text-sm text-gray-500 mb-1">Risk Score</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${assessment.ai_risk_score}%`,
                    backgroundColor: risk.color === 'green' ? '#22c55e' : risk.color === 'yellow' ? '#eab308' : '#ef4444'
                  }}
                />
              </div>
              <span className="font-bold text-sm">{assessment.ai_risk_score.toFixed(1)}</span>
            </div>
          </div>
        )}

        {assessment.reported_symptoms && showDetails && (
          <div>
            <p className="text-sm text-gray-500 mb-1">Reported Symptoms</p>
            <p className="text-sm">{assessment.reported_symptoms}</p>
          </div>
        )}

        {assessment.ai_recommendation && (
          <div>
            <p className="text-sm text-gray-500 mb-1">AI Recommendation</p>
            <p className="text-sm bg-blue-50 border border-blue-200 rounded-lg p-3">
              {assessment.ai_recommendation}
            </p>
          </div>
        )}

        <div className="text-xs text-gray-400">
          Generated {new Date(assessment.timestamp).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}
