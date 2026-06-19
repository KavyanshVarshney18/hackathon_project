import React, { useState, useMemo, useEffect } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Database } from 'lucide-react';
import { formatCellValue } from '../../utils/formatData';

/**
 * DataTable grid rendering records in page segments.
 */
export default function DataTable({ data = [], columns = [], isLoading = false }) {
  const [visibleCount, setVisibleCount] = useState(50);
  const [sortConfig, setSortConfig] = useState({ key: '', direction: '' }); // '' | 'asc' | 'desc'
  
  // Reset pagination when data or sorting configuration changes
  useEffect(() => {
    setVisibleCount(50);
  }, [data, sortConfig]);

  // Handle header click to trigger sorting
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        // Reset sort
        setSortConfig({ key: '', direction: '' });
        return;
      }
    }
    setSortConfig({ key, direction });
  };

  // Sort and filter data dynamically
  const sortedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (!sortConfig.key || !sortConfig.direction) return data;
    
    const sorted = [...data];
    const { key, direction } = sortConfig;
    const isAsc = direction === 'asc';
    
    sorted.sort((a, b) => {
      let valA = a[key];
      let valB = b[key];
      
      // Handle null/undefined values by placing them at the end
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      
      if (typeof valA === 'number' && typeof valB === 'number') {
        return isAsc ? valA - valB : valB - valA;
      }
      
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      
      if (strA < strB) return isAsc ? -1 : 1;
      if (strA > strB) return isAsc ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [data, sortConfig]);

  // Visible chunk (infinite scroll)
  const visibleData = useMemo(() => {
    return sortedData.slice(0, visibleCount);
  }, [sortedData, visibleCount]);

  // Scroll event handler for infinite scrolling
  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    // Trigger when user scrolls to within 45px of the bottom
    if (scrollHeight - scrollTop - clientHeight < 45) {
      if (visibleCount < sortedData.length) {
        setVisibleCount((prev) => Math.min(prev + 50, sortedData.length));
      }
    }
  };

  // Render sorting arrows
  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key) {
      return <ChevronsUpDown className="w-3.5 h-3.5 text-text-muted opacity-40 group-hover:opacity-100 transition-opacity" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-3.5 h-3.5 text-accent" />
      : <ChevronDown className="w-3.5 h-3.5 text-accent" />;
  };

  return (
    <div className="w-full bg-surface border border-border rounded-xl overflow-hidden shadow-xl flex flex-col">
      {/* Table grid wrapper */}
      <div 
        onScroll={handleScroll}
        className="overflow-x-auto overflow-y-auto max-h-[550px] relative"
      >
        <table className="w-full text-left border-collapse">
          {/* Sticky Header */}
          <thead className="sticky top-0 z-10 bg-surface-2 shadow-sm">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="py-3 px-4 text-[11px] font-heading font-semibold uppercase tracking-wider text-text-muted cursor-pointer select-none group hover:text-text transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {renderSortIndicator(col.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
          {/* Body */}
          <tbody className="divide-y divide-border/40 font-sans text-sm">
            {/* Loading skeletons */}
            {isLoading ? (
              Array.from({ length: 8 }).map((_, rIndex) => (
                <tr key={rIndex} className={rIndex % 2 === 0 ? 'bg-surface' : 'bg-surface-2/20'}>
                  {columns.map((col, cIndex) => (
                    <td key={cIndex} className="py-3.5 px-4">
                      <div className="h-4 bg-surface-2 rounded-md animate-pulse w-5/6" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleData.length === 0 ? (
              /* Empty state */
              <tr>
                <td colSpan={columns.length || 1} className="py-16 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Database className="w-12 h-12 text-text-muted/40" />
                    <p className="font-heading font-medium text-text-muted text-base">No data yet</p>
                    <p className="text-text-muted/70 text-xs">Pull data to get started</p>
                  </div>
                </td>
              </tr>
            ) : (
              /* Records */
              visibleData.map((row, rIndex) => (
                <tr
                  key={rIndex}
                  className={`transition-colors duration-100 hover:bg-accent hover:bg-opacity-[0.08] ${
                    rIndex % 2 === 0 ? 'bg-surface' : 'bg-surface-2/20'
                  }`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="py-3 px-4 text-text/90 font-medium">
                      {formatCellValue(row[col.key])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!isLoading && sortedData.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-border bg-surface-2/30">
          {/* Range string */}
          <span className="text-xs text-text-muted font-sans">
            Showing <span className="text-text font-semibold">{visibleData.length}</span> of{' '}
            <span className="text-text font-semibold">{sortedData.length}</span> records
          </span>

          {/* Loader indicator when more records are available */}
          {visibleData.length < sortedData.length && (
            <div className="flex items-center gap-1.5 text-xs text-accent font-heading font-semibold animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
              Scroll down to load more records
            </div>
          )}
        </div>
      )}
    </div>
  );
}
