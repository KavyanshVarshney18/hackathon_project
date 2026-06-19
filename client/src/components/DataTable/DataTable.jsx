import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Database, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCellValue } from '../../utils/formatData';

/**
 * DataTable grid rendering records in page segments.
 */
export default function DataTable({ data = [], columns = [], isLoading = false }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: '', direction: '' }); // '' | 'asc' | 'desc'
  const itemsPerPage = 25;
  
  // Reset pagination when data changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [data]);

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
    setCurrentPage(1); // Reset to page 1 on sort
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

  // Paginated chunk
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedData, currentPage]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / itemsPerPage));
  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;
  
  const showingStart = sortedData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const showingEnd = Math.min(currentPage * itemsPerPage, sortedData.length);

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
      <div className="overflow-x-auto overflow-y-auto max-h-[550px] relative">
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
            ) : paginatedData.length === 0 ? (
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
              paginatedData.map((row, rIndex) => (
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
            Showing <span className="text-text font-semibold">{showingStart}</span>–
            <span className="text-text font-semibold">{showingEnd}</span> of{' '}
            <span className="text-text font-semibold">{sortedData.length}</span> records
          </span>

          {/* Pagination CTAs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={!hasPrevPage}
              className="p-1.5 border border-border text-text-muted hover:text-text disabled:opacity-30 rounded-lg hover:bg-surface-2 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <span className="text-xs text-text-muted font-heading font-semibold px-2">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={!hasNextPage}
              className="p-1.5 border border-border text-text-muted hover:text-text disabled:opacity-30 rounded-lg hover:bg-surface-2 transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
