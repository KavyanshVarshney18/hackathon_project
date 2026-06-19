/**
 * Groups and aggregates rows by a specified field.
 * 
 * @param {Array<Object>} rows - The data records to aggregate
 * @param {Object} config - Aggregation parameters
 * @param {string} config.groupByField - Field to group by
 * @param {string} config.aggregation - 'count' | 'sum' | 'average'
 * @param {string} [config.aggregationField] - Numeric field to aggregate (for sum/average)
 * @returns {Array<{ name: string, value: number }>} Sorted array of name/value pairs
 */
export function aggregateData(rows, config) {
  if (!rows || !Array.isArray(rows) || rows.length === 0 || !config || !config.groupByField) {
    return [];
  }
  
  const { groupByField, aggregation, aggregationField } = config;
  const groups = {};
  
  // Group rows
  rows.forEach(row => {
    const rawVal = row[groupByField];
    let name = 'Unknown';
    
    if (rawVal !== null && rawVal !== undefined) {
      const trimmed = String(rawVal).trim();
      if (trimmed !== '') {
        name = trimmed;
      }
    }
    
    if (!groups[name]) {
      groups[name] = [];
    }
    groups[name].push(row);
  });
  
  // Compute aggregation per group
  const aggregated = Object.entries(groups).map(([name, groupRows]) => {
    let value = 0;
    
    if (aggregation === 'count') {
      value = groupRows.length;
    } else if (aggregation === 'sum') {
      let total = 0;
      groupRows.forEach(row => {
        const val = parseFloat(row[aggregationField]);
        if (!isNaN(val)) {
          total += val;
        }
      });
      value = total;
    } else if (aggregation === 'average') {
      let total = 0;
      let validCount = 0;
      groupRows.forEach(row => {
        const val = parseFloat(row[aggregationField]);
        if (!isNaN(val)) {
          total += val;
          validCount++;
        }
      });
      value = validCount > 0 ? total / validCount : 0;
    }
    
    // Round to 2 decimal places if it's a decimal number
    if (typeof value === 'number' && !Number.isInteger(value)) {
      value = Math.round(value * 100) / 100;
    }
    
    return { name, value };
  });
  
  // Sort descending by aggregated value
  return aggregated.sort((a, b) => b.value - a.value);
}

/**
 * Returns fields flagged as categorical in metadata.
 * 
 * @param {Array<Object>} fieldMetadata - Field descriptions
 * @returns {Array<Object>} Categorical fields
 */
export function getCategorialFields(fieldMetadata) {
  if (!fieldMetadata || !Array.isArray(fieldMetadata)) {
    return [];
  }
  return fieldMetadata.filter(field => field.categorical === true);
}

/**
 * Returns fields flagged as numeric in metadata.
 * 
 * @param {Array<Object>} fieldMetadata - Field descriptions
 * @returns {Array<Object>} Numeric fields
 */
export function getNumericFields(fieldMetadata) {
  if (!fieldMetadata || !Array.isArray(fieldMetadata)) {
    return [];
  }
  return fieldMetadata.filter(field => field.type === 'number');
}

/**
 * Generates user-friendly label for the selected aggregation.
 * 
 * @param {string} aggregation - 'count' | 'sum' | 'average'
 * @param {string} fieldLabel - Field title
 * @returns {string} Human-readable label
 */
export function formatAggregationLabel(aggregation, fieldLabel) {
  if (aggregation === 'count') {
    return 'Count of Records';
  }
  
  const label = fieldLabel || '';
  if (aggregation === 'sum') {
    return `Sum of ${label}`;
  }
  
  if (aggregation === 'average') {
    return `Average of ${label}`;
  }
  
  return '';
}
