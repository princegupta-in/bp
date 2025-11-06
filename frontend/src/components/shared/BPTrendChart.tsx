import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface BPData {
  date: string;
  systolic: number;
  diastolic: number;
  pulse: number;
}

interface BPTrendChartProps {
  data: BPData[];
}

export function BPTrendChart({ data }: BPTrendChartProps) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => {
              const date = new Date(value);
              return `${date.getMonth() + 1}/${date.getDate()}`;
            }}
          />
          <YAxis tick={{ fontSize: 12 }} label={{ value: 'mmHg', angle: -90, position: 'insideLeft' }} />
          <Tooltip 
            labelFormatter={(value) => {
              const date = new Date(value as string);
              return date.toLocaleDateString();
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="systolic" 
            stroke="#ef4444" 
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Systolic"
          />
          <Line 
            type="monotone" 
            dataKey="diastolic" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Diastolic"
          />
          <Line 
            type="monotone" 
            dataKey="pulse" 
            stroke="#8b5cf6" 
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Pulse (bpm)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
