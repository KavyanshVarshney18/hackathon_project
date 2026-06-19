import React from 'react';
import { RefreshCw, Download } from 'lucide-react';

/**
 * TableToolbar component managing toggles, count indicator badges,
 * fetch actions, and CSV exporting triggers.
 */
export default function TableToolbar({
  entity,
  onEntityChange,
  onFetchData,
  isLoading,
  totalCount,
  onExportCSV,
  data = [],
  columns = [],
  lastFetched = null,
}) {
  
  // Local CSV export handler
  const handleExportCSV = () => {
    if (onExportCSV) {
      onExportCSV();
      return;
    }
    
    if (!data || data.length === 0) return;
    
    // Generate CSV headers
    const headers = columns.map(col => `"${col.label.replace(/"/g, '""')}"`).join(',');
    
    // Generate CSV rows
    const rows = data.map(row => {
      return columns.map(col => {
        let val = row[col.key];
        if (val === null || val === undefined) {
          val = '';
        }
        // Escape quotes
        const escaped = String(val).replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',');
    });
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${entity.toLowerCase()}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-2.5 w-full bg-surface border border-border rounded-xl p-4 shadow-lg mb-4">
      {/* Top row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        {/* Toggle Pills */}
        <div className="flex items-center bg-bg p-1 rounded-full border border-border">
          <button
            onClick={() => !isLoading && onEntityChange('User')}
            disabled={isLoading}
            className={`px-4 py-1.5 text-xs font-heading font-semibold rounded-full transition-all duration-150 ${
              entity === 'User'
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-muted hover:text-text'
            }`}
          >
            Users
          </button>
          <button
            onClick={() => !isLoading && onEntityChange('Position')}
            disabled={isLoading}
            className={`px-4 py-1.5 text-xs font-heading font-semibold rounded-full transition-all duration-150 ${
              entity === 'Position'
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-muted hover:text-text'
            }`}
          >
            Positions
          </button>
        </div>

        {/* Center: loaded badge */}
        {totalCount > 0 && (
          <div className="flex items-center gap-1.5 bg-success/10 border border-success/20 text-success text-xs font-heading font-semibold px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            {totalCount} records loaded
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          {/* CSV Export */}
          {totalCount > 0 && (
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 border border-border text-text-muted hover:text-text hover:bg-surface-2 text-xs font-heading font-semibold rounded-lg transition-colors cursor-pointer"
              title="Export to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}

          {/* Pull Data */}
          <button
            onClick={onFetchData}
            disabled={isLoading}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-accent hover:bg-accent/90 disabled:opacity-50 text-white text-xs font-heading font-semibold rounded-lg shadow-md shadow-accent/15 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Pulling...' : 'Pull Data'}
          </button>
        </div>
      </div>
      
      {/* Bottom Row: Timestamp */}
      {lastFetched && (
        <div className="text-[11px] text-text-muted font-sans self-start">
          Last sync: <span className="text-text font-medium">{lastFetched}</span>
        </div>
      )}
    </div>
  );
}
