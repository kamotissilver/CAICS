import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AlertItem {
  id: string;
  type: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
}

interface AlertPanelProps {
  alerts: AlertItem[];
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return <AlertCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const getVariant = (type: string) => {
    switch (type) {
      case 'critical':
        return 'destructive';
      default:
        return 'default';
    }
  };

  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Alert variant={getVariant(alert.type)} className={
              alert.type === 'warning' ? 'border-yellow-500 bg-yellow-50' : ''
            }>
              {getIcon(alert.type)}
              <AlertTitle className="flex items-center justify-between">
                <span>{alert.title}</span>
                <span className="text-xs font-normal opacity-70">{alert.timestamp}</span>
              </AlertTitle>
              <AlertDescription>{alert.message}</AlertDescription>
            </Alert>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
