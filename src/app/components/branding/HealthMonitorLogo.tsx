import { Heart } from 'lucide-react';

interface HealthMonitorLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function HealthMonitorLogo({ size = 'md', showText = true }: HealthMonitorLogoProps) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const iconSizes = {
    sm: 20,
    md: 28,
    lg: 36,
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`${sizes[size]} rounded-2xl gradient-medical flex items-center justify-center shadow-lg`}>
        <Heart className="text-white" size={iconSizes[size]} fill="white" />
      </div>
      {showText && (
        <div className="flex flex-col">
          <h1 className={`${textSizes[size]} font-bold text-dlsu-green leading-none`}>
            C.A.I.C.S Health Monitor
          </h1>
          <p className="text-xs text-gray-500 font-medium">Community AI-Integrated Care System</p>
        </div>
      )}
    </div>
  );
}
