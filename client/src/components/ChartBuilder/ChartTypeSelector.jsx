import React from 'react';
import { BarChart3, PieChart } from 'lucide-react';

/**
 * ChartTypeSelector component to select between Bar and Pie charts.
 */
export default function ChartTypeSelector({ value = 'bar', onChange }) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Label */}
      <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-text-muted">
        Chart Type
      </span>
      
      {/* Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Bar Chart Option */}
        <button
          type="button"
          onClick={() => onChange('bar')}
          className={`flex flex-col items-start p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-150 select-none ${
            value === 'bar'
              ? 'border-2 border-accent bg-accent/10 text-accent shadow-sm shadow-accent/5'
              : 'border-border bg-surface-2 text-text hover:border-text-muted/30'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <BarChart3 className={`w-4.5 h-4.5 ${value === 'bar' ? 'text-accent' : 'text-text-muted'}`} />
            <span className="font-heading font-semibold text-sm">Bar Chart</span>
          </div>
          <span className="text-xs text-text-muted">Compare groups</span>
        </button>

        {/* Pie Chart Option */}
        <button
          type="button"
          onClick={() => onChange('pie')}
          className={`flex flex-col items-start p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-150 select-none ${
            value === 'pie'
              ? 'border-2 border-accent bg-accent/10 text-accent shadow-sm shadow-accent/5'
              : 'border-border bg-surface-2 text-text hover:border-text-muted/30'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <PieChart className={`w-4.5 h-4.5 ${value === 'pie' ? 'text-accent' : 'text-text-muted'}`} />
            <span className="font-heading font-semibold text-sm">Pie Chart</span>
          </div>
          <span className="text-xs text-text-muted">Show proportions</span>
        </button>
      </div>
    </div>
  );
}
