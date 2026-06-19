import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';

/**
 * Custom Tooltip component for the BarChart, matching the dark theme.
 */
const CustomTooltip = ({ active, payload, label, aggregationLabel }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-surface border border-accent p-3 rounded-lg shadow-2xl font-sans text-xs">
        <p className="text-text font-heading font-semibold mb-1 text-sm">{data.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5 text-text-muted">
          <span className="font-medium">{aggregationLabel}:</span>
          <span className="text-accent-2 font-bold font-mono">
            {typeof data.value === 'number' ? data.value.toLocaleString() : data.value}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * BarChartView renders a responsive bar chart with custom styles and gradients.
 */
export default function BarChartView({ data = [], aggregationLabel = 'Value', groupByLabel = 'Group' }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[380px] flex flex-col items-center justify-center gap-2 border border-dashed border-border rounded-xl bg-surface/5">
        <BarChart3 className="w-10 h-10 text-text-muted/30" />
        <p className="font-heading font-medium text-text-muted text-sm">No data to display</p>
      </div>
    );
  }

  const isRotated = data.length > 8;

  return (
    <div className="w-full h-[380px] font-sans">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 10, left: 10, bottom: isRotated ? 45 : 10 }}
        >
          {/* Gradient Definition */}
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" />
              <stop offset="100%" stopColor="var(--color-accent-2)" />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          
          {/* X Axis */}
          <XAxis
            dataKey="name"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-border)' }}
            angle={isRotated ? -30 : 0}
            textAnchor={isRotated ? 'end' : 'middle'}
            interval={0}
          />
          
          {/* Y Axis */}
          <YAxis
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
          />
          
          {/* Custom Tooltip */}
          <Tooltip
            content={<CustomTooltip aggregationLabel={aggregationLabel} />}
            cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
          />
          
          {/* Bar */}
          <Bar
            dataKey="value"
            fill="url(#barGradient)"
            radius={[6, 6, 0, 0]}
            maxBarSize={45}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
