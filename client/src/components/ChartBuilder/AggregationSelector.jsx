import React from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * AggregationSelector component to specify numerical aggregation rules (Count, Sum, Average).
 */
export default function AggregationSelector({
  aggregation = 'count',
  onAggregationChange,
  aggregationField = '',
  onFieldChange,
  numericFields = [],
}) {
  const hasNumericFields = numericFields && numericFields.length > 0;
  const isFieldRequired = aggregation === 'sum' || aggregation === 'average';
  const showWarning = isFieldRequired && !aggregationField;

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Label */}
      <div className="flex items-center">
        <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-text-muted">
          Aggregation
        </span>
        <span className="text-danger ml-0.5 text-xs font-bold">*</span>
      </div>

      {/* Pill Radio Buttons Container */}
      <div className="flex bg-bg p-1 rounded-xl border border-border w-full">
        {/* Count Button - Always Enabled */}
        <button
          type="button"
          onClick={() => onAggregationChange('count')}
          className={`flex-1 py-2 text-center text-xs font-heading font-semibold rounded-lg transition-all cursor-pointer ${
            aggregation === 'count'
              ? 'bg-accent text-white shadow-sm'
              : 'text-text-muted hover:text-text'
          }`}
        >
          Count
        </button>

        {/* Sum and Average - ONLY show if there are numeric fields */}
        {hasNumericFields && (
          <>
            <button
              type="button"
              onClick={() => onAggregationChange('sum')}
              className={`flex-1 py-2 text-center text-xs font-heading font-semibold rounded-lg transition-all cursor-pointer ${
                aggregation === 'sum'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Sum
            </button>
            <button
              type="button"
              onClick={() => onAggregationChange('average')}
              className={`flex-1 py-2 text-center text-xs font-heading font-semibold rounded-lg transition-all cursor-pointer ${
                aggregation === 'average'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Average
            </button>
          </>
        )}
      </div>

      {/* Animate-in Field Dropdown for Sum/Average */}
      {isFieldRequired && hasNumericFields && (
        <div className="flex flex-col gap-2 mt-1 animate-[fadeIn_0.2s_ease-out]">
          <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
            Value Field
          </span>
          <select
            value={aggregationField}
            onChange={(e) => onFieldChange(e.target.value)}
            className="w-full bg-surface-2 border border-border text-text rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent font-sans transition-all"
          >
            <option value="" disabled>-- Select Numeric Field --</option>
            {numericFields.map(field => (
              <option key={field.key} value={field.key}>
                {field.label} ({field.type})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Warning Badge if active and missing a field */}
      {showWarning && hasNumericFields && (
        <div className="flex items-center gap-2 bg-warning/10 border border-warning/20 text-warning text-xs font-heading font-semibold p-2.5 rounded-lg mt-1 animate-pulse">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Select a field to aggregate</span>
        </div>
      )}
    </div>
  );
}
