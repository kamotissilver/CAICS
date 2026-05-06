import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TrendChartProps {
  title: string;
  data: Array<{ time: string; value: number }>;
  color: string;
  yAxisDomain?: [number, number];
  compact?: boolean;
}

export function TrendChart({ title, data, color, yAxisDomain, compact = false }: TrendChartProps) {
  return (
    <Card className="bg-white">
      <CardHeader className={compact ? "pb-2" : ""}>
        <CardTitle className={compact ? "text-base" : "text-lg"}>{title}</CardTitle>
      </CardHeader>
      <CardContent className={compact ? "pt-2" : ""}>
        <ResponsiveContainer width="100%" height={compact ? 150 : 200}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 10 }}
              stroke="#9ca3af"
            />
            <YAxis 
              domain={yAxisDomain}
              tick={{ fontSize: 10 }}
              stroke="#9ca3af"
              width={35}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '12px'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={color} 
              strokeWidth={2}
              dot={{ fill: color, r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}