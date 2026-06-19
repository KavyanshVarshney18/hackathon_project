import React from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * GroupBySelector component to choose which field to group the dataset by.
 */
export default function GroupBySelector({ fields = [], value = '', onChange }) {
  const selectedField = fields.find(f => f.key === value);
  const previewText = selectedField 
    ? `Groups data by ${selectedField.label}` 
    : 'Select a field to group by';

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Label and Info Tooltip */}
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-text-muted">
          Group By
        </span>
        
        {/* Tooltip Wrapper */}
        <div className="relative group inline-flex items-center">
          <HelpCircle className="w-3.5 h-3.5 text-text-muted/70 hover:text-text cursor-help transition-colors" />
          
          {/* Tooltip Content */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col bg-surface border border-border shadow-xl rounded px-2.5 py-1.5 text-[11px] font-medium text-text w-48 text-center leading-normal z-30 pointer-events-none">
            Field used to create chart categories
            {/* Tooltip Arrow */}
            <div className="w-2 h-2 bg-surface border-r border-b border-border rotate-45 absolute top-full left-1/2 -translate-x-1/2 -translate-y-1" />
          </div>
        </div>
      </div>
      
      {/* Selector Dropdown */}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-2 border border-border text-text rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent font-sans transition-all"
      >
        <option value="" disabled>-- Select Group-By Field --</option>
        {fields.map(field => (
          <option key={field.key} value={field.key}>
            {field.label}
          </option>
        ))}
      </select>
      
      {/* Preview Text */}
      <span className="text-[11px] font-sans text-text-muted mt-0.5">
        {previewText}
      </span>
    </div>
  );
}
