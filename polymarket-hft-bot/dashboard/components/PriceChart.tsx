import React, { useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface PriceData {
  timestamp: number;
  price: number;
  volume: number;
}

interface PriceChartProps {
  market: string;
  data: PriceData[];
  timeframe: '1m' | '5m' | '15m' | '1h';
}

export const PriceChart: React.FC<PriceChartProps> = ({ market, data, timeframe }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  
  return (
    <div ref={chartRef} className="price-chart">
      <h3>{market} - {timeframe}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={(ts) => new Date(ts).toLocaleTimeString()}
          />
          <YAxis domain={['auto', 'auto']} />
          <Tooltip 
            labelFormatter={(ts) => new Date(ts).toLocaleString()}
            formatter={(value: number) => [`$${value.toFixed(4)}`, 'Price']}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#00f5ff" 
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
