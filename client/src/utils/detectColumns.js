/**
 * Dynamically detects columns and their metadata from a list of records.
 * Useful as a fallback when hardcoded metadata is not available.
 * 
 * @param {Array<Object>} rows - The raw records to analyze
 * @returns {Array<Object>} Detected field metadata objects
 */
export function detectColumns(rows) {
  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    return [];
  }
  
  const sample = rows[0];
  return Object.keys(sample).map(key => {
    const value = sample[key];
    let type = 'string';
    let categorical = true;
    
    if (typeof value === 'number') {
      type = 'number';
      categorical = false;
    } else if (typeof value === 'boolean') {
      type = 'boolean';
      categorical = true;
    }
    
    // Convert camelCase or snake_case key to Capitalized Word label
    const label = key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
      
    return {
      key,
      label,
      type,
      categorical,
    };
  });
}
