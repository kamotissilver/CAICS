import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { motion } from 'motion/react';

interface VitalSignCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  range?: string;
}

export function VitalSignCard({ icon: Icon, label, value, unit, status, range }: VitalSignCardProps) {
  const statusColors = {
    normal: 'text-green-600 bg-green-50',
    warning: 'text-yellow-600 bg-yellow-50',
    critical: 'text-red-600 bg-red-50'
  };

  const borderColors = {
    normal: 'border-green-200',
    warning: 'border-yellow-200',
    critical: 'border-red-200'
  };

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`border-2 ${borderColors[status]} transition-all`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className={`p-3 rounded-lg ${statusColors[status]}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className={`text-xs px-2 py-1 rounded ${statusColors[status]}`}>
              {status.toUpperCase()}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-500">{label}</p>
            <motion.div 
              className="flex items-baseline gap-2 mt-2"
              key={value}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <span className="text-3xl font-semibold">{value}</span>
              <span className="text-gray-500">{unit}</span>
            </motion.div>
            {range && (
              <p className="text-xs text-gray-400 mt-1">Normal: {range}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
