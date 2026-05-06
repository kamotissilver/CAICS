import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface MobileVitalCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  range?: string;
}

export function MobileVitalCard({ icon: Icon, label, value, unit, status, range }: MobileVitalCardProps) {
  const statusColors = {
    normal: 'from-green-500 to-green-600',
    warning: 'from-yellow-500 to-yellow-600',
    critical: 'from-red-500 to-red-600'
  };

  const bgColors = {
    normal: 'bg-green-50',
    warning: 'bg-yellow-50',
    critical: 'bg-red-50'
  };

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileTap={{ scale: 0.98 }}
      className={`${bgColors[status]} rounded-2xl p-4 border border-gray-200`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${statusColors[status]} text-white`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className={`text-xs px-2 py-1 rounded-full ${
          status === 'normal' ? 'bg-green-100 text-green-700' :
          status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {status === 'normal' ? '✓ Normal' : status === 'warning' ? '⚠ Warning' : '⚠ Critical'}
        </div>
      </div>
      
      <div>
        <p className="text-sm text-gray-600 mb-1">{label}</p>
        <motion.div 
          className="flex items-baseline gap-2"
          key={value}
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-4xl font-bold text-gray-900">{value}</span>
          <span className="text-lg text-gray-500">{unit}</span>
        </motion.div>
        {range && (
          <p className="text-xs text-gray-500 mt-2">Normal: {range}</p>
        )}
      </div>
    </motion.div>
  );
}
