import React from 'react';
import { BarChart3, TrendingUp, Group, BarChart2, PieChart } from 'lucide-react';
import BarChartView from './BarChartView';
import PieChartView from './PieChartView';
import { formatAggregationLabel } from '../../services/aggregationService';

/**
 * ChartRenderer wraps and renders the active chart along with group statistics.
 */
export default function ChartRenderer({
  chartConfig,
  aggregatedData = [],
  fieldMetadata = [],
  onRenderChart,
  chartRef,
  exportButton = null, // Injected export button from Dashboard
}) {
  const { chartType, groupByField, aggregation, aggregationField } = chartConfig;

  // Find labels for headings
  const groupFieldObj = fieldMetadata.find(f => f.key === groupByField);
  const aggFieldObj = fieldMetadata.find(f => f.key === aggregationField);
  
  const groupByLabel = groupFieldObj ? groupFieldObj.label : groupByField || 'Field';
  const aggFieldLabel = aggFieldObj ? aggFieldObj.label : '';
  const aggregationLabel = formatAggregationLabel(aggregation, aggFieldLabel);

  // Compute stats
  const hasData = aggregatedData && aggregatedData.length > 0;
  
  const stats = React.useMemo(() => {
    if (!hasData) return null;
    
    // Since aggregatedData is already sorted descending:
    const totalGroups = aggregatedData.length;
    const highest = aggregatedData[0];
    const lowest = aggregatedData[totalGroups - 1];
    const sum = aggregatedData.reduce((acc, curr) => acc + curr.value, 0);
    
    return {
      totalGroups,
      highest,
      lowest,
      sum: typeof sum === 'number' && !Number.isInteger(sum) ? Math.round(sum * 100) / 100 : sum,
    };
  }, [aggregatedData, hasData]);

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-xl flex flex-col w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading font-semibold text-text text-base">Chart Preview</h3>
            
            {/* Chart Type Badge */}
            <span className="flex items-center gap-1 bg-accent/15 border border-accent/35 text-accent text-[10px] uppercase font-heading font-bold px-2.5 py-0.5 rounded-full">
              {chartType === 'pie' ? (
                <>
                  <PieChart className="w-3 h-3" />
                  Pie
                </>
              ) : (
                <>
                  <BarChart2 className="w-3 h-3" />
                  Bar
                </>
              )}
            </span>
          </div>
          
          {/* Subtitle */}
          {groupByField && (
            <p className="text-xs text-text-muted mt-0.5">
              <span className="text-text font-medium">{groupByLabel}</span> &middot;{' '}
              <span className="text-text-muted font-normal">{aggregationLabel}</span>
            </p>
          )}
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          {exportButton}
          
          <button
            onClick={onRenderChart}
            className="px-3.5 py-2 bg-accent hover:bg-accent/90 text-white text-xs font-heading font-bold rounded-lg transition-colors cursor-pointer"
          >
            Render Chart
          </button>
        </div>
      </div>

      {/* Capture wrapper div (white/dark compatible background set inside) */}
      <div 
        ref={chartRef} 
        id="chart-capture-container"
        className="bg-surface p-4 rounded-xl border border-border/30"
      >
        {/* Render actual chart */}
        {hasData ? (
          chartType === 'pie' ? (
            <PieChartView
              data={aggregatedData}
              aggregationLabel={aggregationLabel}
              groupByLabel={groupByLabel}
            />
          ) : (
            <BarChartView
              data={aggregatedData}
              aggregationLabel={aggregationLabel}
              groupByLabel={groupByLabel}
            />
          )
        ) : (
          /* Empty state */
          <div className="w-full h-[380px] flex flex-col items-center justify-center gap-3 bg-bg/25 border border-dashed border-border rounded-xl">
            <BarChart3 className="w-12 h-12 text-text-muted/20 animate-pulse" />
            <div className="text-center">
              <p className="font-heading font-medium text-text-muted text-sm">Empty Chart</p>
              <p className="text-text-muted/60 text-xs mt-0.5">
                Build your chart using the controls on the left
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stats row below chart */}
      {hasData && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-4 border-t border-border bg-surface-2/20 rounded-xl p-4">
          {/* Total groups */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              Total Categories
            </span>
            <span className="text-lg font-heading font-bold text-accent-2">
              {stats.totalGroups}
            </span>
          </div>

          {/* Highest group */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              Highest
            </span>
            <span className="text-sm font-heading font-bold text-text truncate" title={stats.highest.name}>
              {stats.highest.name}
            </span>
            <span className="text-xs font-mono text-success font-semibold">
              ({stats.highest.value.toLocaleString()})
            </span>
          </div>

          {/* Lowest group */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              Lowest
            </span>
            <span className="text-sm font-heading font-bold text-text truncate" title={stats.lowest.name}>
              {stats.lowest.name}
            </span>
            <span className="text-xs font-mono text-danger font-semibold">
              ({stats.lowest.value.toLocaleString()})
            </span>
          </div>

          {/* Total aggregation sum */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-text-muted">
              Total Sum
            </span>
            <span className="text-lg font-heading font-bold text-text">
              {stats.sum.toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
