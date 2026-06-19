import React, { useState, useEffect } from 'react';
import { Filter, Plus, X, Check } from 'lucide-react';

/**
 * Builds an OData $filter string from the active filter list.
 * Values are escaped to prevent issues with single quotes and special characters.
 * 
 * @param {Array<Object>} filters - Array of filter configurations
 * @returns {string} The formatted OData $filter string
 */
export function buildODataFilter(filters) {
  if (!filters || !Array.isArray(filters) || filters.length === 0) {
    return '';
  }
  
  const validFilters = filters.filter(
    f => f.field && f.operator && f.value !== undefined && f.value !== ''
  );
  
  if (validFilters.length === 0) {
    return '';
  }
  
  return validFilters
    .map(f => {
      // Escape single quotes for OData values by doubling them
      const escapedVal = String(f.value).replace(/'/g, "''");
      
      // Note: We do NOT encode the filter structure here; the overall Axios params serializer
      // or HTTP client will URL-encode the final query parameters correctly.
      if (f.operator === 'equals') {
        return `${f.field} eq '${escapedVal}'`;
      } else if (f.operator === 'contains') {
        return `substringof('${escapedVal}',${f.field}) eq true`;
      } else if (f.operator === 'starts with') {
        return `startswith(${f.field},'${escapedVal}') eq true`;
      }
      return '';
    })
    .filter(str => str !== '')
    .join(' and ');
}

/**
 * FilterPanel component rendering filter rules builder.
 */
export default function FilterPanel({ columns, onApplyFilters, activeFilters = [] }) {
  const [localFilters, setLocalFilters] = useState([]);
  
  // Sync active filters on mount or change
  useEffect(() => {
    setLocalFilters(
      activeFilters.map(f => ({
        ...f,
        id: f.id || Math.random().toString(36).substr(2, 9),
      }))
    );
  }, [activeFilters]);
  
  const handleAddFilter = () => {
    if (columns.length === 0) return;
    
    // Choose the first column as default field
    const defaultField = columns[0].key;
    const newFilter = {
      id: Math.random().toString(36).substr(2, 9),
      field: defaultField,
      operator: 'equals',
      value: '',
    };
    
    setLocalFilters([...localFilters, newFilter]);
  };
  
  const handleRemoveFilter = (id) => {
    setLocalFilters(localFilters.filter(f => f.id !== id));
  };
  
  const handleUpdateFilter = (id, key, value) => {
    setLocalFilters(
      localFilters.map(f => (f.id === id ? { ...f, [key]: value } : f))
    );
  };
  
  const handleApply = () => {
    onApplyFilters(localFilters);
  };
  
  const handleClearAll = () => {
    setLocalFilters([]);
    onApplyFilters([]);
  };
  
  const activeCount = localFilters.filter(f => f.value !== '').length;
  
  return (
    <div className="bg-surface border border-border rounded-xl p-5 w-full transition-all duration-200 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Filter className="w-4.5 h-4.5 text-accent" />
          <h3 className="font-heading font-semibold text-text text-base">Filters</h3>
          {activeCount > 0 && (
            <span className="flex items-center justify-center bg-accent text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-5 h-5">
              {activeCount}
            </span>
          )}
        </div>
        
        <button
          onClick={handleAddFilter}
          className="flex items-center gap-1 text-xs font-heading font-medium text-accent hover:text-accent-2 transition-colors px-2 py-1.5 rounded-md hover:bg-surface-2"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Filter
        </button>
      </div>
      
      {/* Filter rows */}
      {localFilters.length === 0 ? (
        <div className="py-6 text-center text-text-muted text-sm border border-dashed border-border rounded-lg bg-bg/30">
          No filters added yet
        </div>
      ) : (
        <div className="flex flex-col gap-3 mb-4 max-h-[240px] overflow-y-auto pr-1">
          {localFilters.map((filter) => (
            <div key={filter.id} className="flex items-center gap-2 bg-surface-2 p-3 rounded-lg border border-border">
              {/* Field Select */}
              <select
                value={filter.field}
                onChange={(e) => handleUpdateFilter(filter.id, 'field', e.target.value)}
                className="flex-1 bg-bg border border-border text-text rounded px-2.5 py-1.5 text-sm focus:outline-none focus:border-accent font-sans"
              >
                {columns.map(col => (
                  <option key={col.key} value={col.key}>
                    {col.label}
                  </option>
                ))}
              </select>
              
              {/* Operator Select */}
              <select
                value={filter.operator}
                onChange={(e) => handleUpdateFilter(filter.id, 'operator', e.target.value)}
                className="w-32 bg-bg border border-border text-text rounded px-2.5 py-1.5 text-sm focus:outline-none focus:border-accent font-sans"
              >
                <option value="equals">equals</option>
                <option value="contains">contains</option>
                <option value="starts with">starts with</option>
              </select>
              
              {/* Value Input */}
              <input
                type="text"
                value={filter.value}
                onChange={(e) => handleUpdateFilter(filter.id, 'value', e.target.value)}
                placeholder="Value..."
                className="flex-1 bg-bg border border-border text-text rounded px-2.5 py-1.5 text-sm focus:outline-none focus:border-accent font-sans placeholder-text-muted/50"
              />
              
              {/* Delete Button */}
              <button
                onClick={() => handleRemoveFilter(filter.id)}
                className="p-1.5 text-text-muted hover:text-danger rounded hover:bg-bg/50 transition-colors"
                title="Remove filter"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      
      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-4 pt-3 border-t border-border">
        <button
          onClick={handleApply}
          className="flex-1 bg-accent hover:bg-accent/90 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-accent/20"
        >
          <Check className="w-4 h-4" />
          Apply Filters
        </button>
        {localFilters.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs font-semibold text-text-muted hover:text-text hover:underline transition-colors px-3 py-2.5 rounded-lg"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );
}
