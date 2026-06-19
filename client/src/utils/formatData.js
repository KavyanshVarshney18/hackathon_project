/**
 * Formats a value for display in the UI data table.
 * 
 * @param {*} value - The raw value to format
 * @returns {string} The formatted string representation
 */
export function formatCellValue(value) {
  if (value === null || value === undefined) {
    return '—';
  }
  
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  
  if (typeof value === 'string') {
    if (value.length > 40) {
      return value.substring(0, 40) + '...';
    }
    return value;
  }
  
  return String(value);
}

/**
 * Flattens an OData response row. Replaces __deferred and results objects
 * with null to avoid rendering complex nested objects or causing issues.
 * 
 * @param {Object} row - The raw OData record object
 * @returns {Object} The flattened record object
 */
export function flattenODataRow(row) {
  if (!row || typeof row !== 'object') {
    return row;
  }
  
  const flattened = {};
  
  for (const [key, value] of Object.entries(row)) {
    // Skip metadata properties
    if (key === '__metadata') {
      continue;
    }
    
    if (value && typeof value === 'object') {
      if ('__deferred' in value) {
        flattened[key] = null;
      } else if ('results' in value) {
        flattened[key] = null;
      } else {
        // For other objects (like localized external names or nested elements),
        // we can try to extract string values or check if they have a localized label
        // if they are simple objects, or just stringify/flatten further.
        // Let's check if there is an easy value, e.g., if there's a label or localized name
        if ('externalName_en_US' in value) {
          flattened[key] = value.externalName_en_US;
        } else if ('name' in value) {
          flattened[key] = value.name;
        } else {
          flattened[key] = JSON.stringify(value);
        }
      }
    } else {
      flattened[key] = value;
    }
  }
  
  return flattened;
}

/**
 * Map utility to flatten a batch of OData rows.
 * 
 * @param {Array<Object>} rows - The array of OData rows
 * @returns {Array<Object>} The array of flattened rows
 */
export function prepareTableData(rows) {
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows.map(flattenODataRow);
}
