
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { StockDataPoint } from '../types';

interface StockChartProps {
  historicalData: StockDataPoint[];
  predictedData: StockDataPoint[];
}

export const StockChart: React.FC<StockChartProps> = ({ historicalData, predictedData }) => {
  const chartData = [...historicalData, ...predictedData.slice(1)];

  const formatYAxis = (tick: number) => `$${tick.toFixed(2)}`;
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-700 p-3 border border-slate-600 rounded-lg shadow-lg">
          <p className="label text-white font-bold">{`${label}`}</p>
          {payload.map((pld: any) => (
             <p key={pld.dataKey} style={{ color: pld.color }}>
                {`${pld.name}: $${pld.value.toFixed(2)}`}
             </p>
          ))}
        </div>
      );
    }
    return null;
  };


  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={{ stroke: '#475569' }}
            tickLine={{ stroke: '#475569' }}
        />
        <YAxis 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            tickFormatter={formatYAxis} 
            axisLine={{ stroke: '#475569' }}
            tickLine={{ stroke: '#475569' }}
            domain={['dataMin - 10', 'dataMax + 10']}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: '#e2e8f0' }} />
        <Line
          type="monotone"
          dataKey="price"
          name="Historical Price"
          data={historicalData}
          stroke="#38bdf8" // sky-400
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="price"
          name="Predicted Price"
          data={predictedData}
          stroke="#4ade80" // green-400
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
