import { Card, CardContent } from './ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Stat {
  label: string;
  value: string;
  change: number;
  unit?: string;
}

interface QuickStatsProps {
  stats: Stat[];
}

export function QuickStats({ stats }: QuickStatsProps) {
  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-3 h-3 text-green-600" />;
    if (change < 0) return <TrendingDown className="w-3 h-3 text-red-600" />;
    return <Minus className="w-3 h-3 text-gray-400" />;
  };

  const getTrendColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-400';
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold">{stat.value}</span>
              {stat.unit && <span className="text-sm text-gray-500">{stat.unit}</span>}
            </div>
            <div className={`flex items-center gap-1 mt-1 text-xs ${getTrendColor(stat.change)}`}>
              {getTrendIcon(stat.change)}
              <span>{Math.abs(stat.change)}% vs avg</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
