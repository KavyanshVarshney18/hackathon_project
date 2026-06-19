import React, { useState } from 'react';
import { Sparkles, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { parseNLPQuery } from '../../services/nlpService';

const EXAMPLES = [
  'Headcount by department',
  'Positions by status as pie',
  'Employees by location',
  'Count by job level',
];

/**
 * PromptInput component to accept natural language questions and convert them to chart configs.
 */
export default function PromptInput({ onChartGenerated, fieldMetadata = [], hasData = false }) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successSpec, setSuccessSpec] = useState(null);

  const handleGenerate = async () => {
    if (!query.trim() || !hasData) return;
    
    setIsLoading(true);
    setError(null);
    setSuccessSpec(null);
    
    try {
      const { chartConfig, error: apiError } = await parseNLPQuery(query, fieldMetadata);
      
      if (apiError) {
        setError(apiError);
      } else if (chartConfig) {
        setSuccessSpec(chartConfig);
        onChartGenerated(chartConfig);
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChipClick = (example) => {
    if (isLoading) return;
    setQuery(example);
    setError(null);
    setSuccessSpec(null);
  };

  return (
    <div
      className="rounded-xl p-5 shadow-xl transition-all duration-200"
      style={{
        background: 'linear-gradient(var(--color-surface), var(--color-surface)) padding-box, linear-gradient(to right, #6366F1, #22D3EE) border-box',
        border: '2px solid transparent',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-accent-2 animate-pulse" />
          <h3 className="font-heading font-semibold text-text text-sm">Ask in Plain English</h3>
        </div>
        <span className="bg-accent-2/10 border border-accent-2/30 text-accent-2 text-[9px] uppercase font-heading font-extrabold px-2 py-0.5 rounded shadow-sm">
          AI Powered
        </span>
      </div>

      {/* Input area */}
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={isLoading}
        placeholder={
          hasData 
            ? "e.g., Show headcount by department as a bar chart" 
            : "⚠️ Please pull data first..."
        }
        className="w-full bg-surface-2 border border-border text-text rounded-xl p-3 min-h-[85px] text-xs focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent font-sans transition-all placeholder-text-muted/40 resize-none"
      />

      {/* Suggestion Chips */}
      <div className="flex flex-wrap gap-1.5 mt-3 mb-4">
        {EXAMPLES.map((example, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleChipClick(example)}
            disabled={isLoading || !hasData}
            className="text-[10px] font-heading font-medium bg-surface-2 hover:bg-surface-2/80 text-text-muted hover:text-text border border-border rounded-full px-3 py-1 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed select-none"
          >
            {example}
          </button>
        ))}
      </div>

      {/* Generate Button Container */}
      <div className="relative group w-full">
        <button
          onClick={handleGenerate}
          disabled={isLoading || !hasData || !query.trim()}
          className="w-full font-heading font-bold text-xs py-2.5 text-white bg-gradient-to-r from-accent to-accent-2 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Analyzing request...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              Generate Chart
            </>
          )}
        </button>

        {/* Hover Tooltip when hasData is false */}
        {!hasData && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col bg-danger/95 border border-danger/20 shadow-xl rounded px-2.5 py-1.5 text-[10px] font-heading font-bold text-white whitespace-nowrap z-20 pointer-events-none">
            Pull data first
            <div className="w-1.5 h-1.5 bg-danger rotate-45 absolute top-full left-1/2 -translate-x-1/2 -translate-y-0.5" />
          </div>
        )}
      </div>

      {/* Success Alert Strip */}
      {successSpec && (
        <div className="mt-3 bg-success/10 border border-success/20 text-success text-xs rounded-lg p-2.5 flex flex-col gap-0.5 animate-[slideDown_0.2s_ease-out]">
          <span className="font-heading font-bold uppercase text-[10px]">Successfully Generated</span>
          <span className="font-sans text-[11px] leading-relaxed">
            Chart: <span className="font-semibold">{successSpec.chartType}</span> &middot; Group by:{' '}
            <span className="font-semibold">
              {fieldMetadata.find(f => f.key === successSpec.groupByField)?.label || successSpec.groupByField}
            </span>{' '}
            &middot; Aggregation:{' '}
            <span className="font-semibold">
              {successSpec.aggregation}
              {successSpec.aggregationField ? ` (${fieldMetadata.find(f => f.key === successSpec.aggregationField)?.label || successSpec.aggregationField})` : ''}
            </span>
          </span>
        </div>
      )}

      {/* Error Alert Strip */}
      {error && (
        <div className="mt-3 bg-danger/10 border border-danger/20 text-danger text-xs rounded-lg p-2.5 flex items-start gap-2 animate-[slideDown_0.2s_ease-out]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 flex flex-col gap-1">
            <p className="font-heading font-bold uppercase text-[10px]">AI Assistant Error</p>
            <p className="font-sans text-[11px] leading-relaxed">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-[10px] font-heading font-bold underline hover:text-text text-left self-start mt-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <span className="block text-[10px] font-sans text-text-muted/60 mt-3.5 text-center leading-normal">
        AI interprets your request &mdash; review chart settings before exporting
      </span>
    </div>
  );
}
