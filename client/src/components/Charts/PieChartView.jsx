import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

const COLORS = [
  '#6366F1',
  '#22D3EE',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#84CC16',
];

/**
 * Custom Tooltip component for the PieChart, matching the dark theme.
 */
const CustomTooltip = ({ active, payload, aggregationLabel }) => {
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
 * Custom external labels for slices that represent > 5% of the total.
 */
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
  if (percent <= 0.05) return null;

  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 18;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="var(--color-text-muted)"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      className="text-[10px] font-sans font-semibold"
    >
      {`${name.length > 12 ? name.substring(0, 10) + '..' : name} (${(percent * 100).toFixed(0)}%)`}
    </text>
  );
};

/**
 * PieChartView renders a donut-styled Pie chart with responsive legends.
 */
export default function PieChartView({ data = [], aggregationLabel = 'Value', groupByLabel = 'Group' }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[380px] flex flex-col items-center justify-center gap-2 border border-dashed border-border rounded-xl bg-surface/5">
        <PieIcon className="w-10 h-10 text-text-muted/30" />
        <p className="font-heading font-medium text-text-muted text-sm">No data to display</p>
      </div>
    );
  }

  // Filter out groups with 0 value to prevent divide by zero or rendering empty slices
  const filteredData = data.filter(item => item.value > 0);

  return (
    <div className="w-full h-[380px] font-sans">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filteredData}
            cx="42%"
            cy="50%"
            labelLine={{ stroke: 'var(--color-border)', strokeWidth: 1 }}
            label={renderCustomizedLabel}
            outerRadius={115} // Adjusted slightly from 140 to prevent truncation of label text in 380px containers
            innerRadius={60}
            paddingAngle={3}
            dataKey="value"
          >
            {filteredData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          
          <Tooltip content={<CustomTooltip aggregationLabel={aggregationLabel} />} />
          
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: '11px',
              fontFamily: 'Plus Jakarta Sans',
              color: 'var(--color-text)',
              paddingLeft: '10px',
              maxHeight: '340px',
              overflowY: 'auto',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
