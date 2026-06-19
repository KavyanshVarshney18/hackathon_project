import axios from 'axios';

const BASE_URL = '/api/sf/odata/v2';

// Base64 encode basic authentication credentials
const getAuthHeader = () => {
  const company = import.meta.env.VITE_SF_COMPANY || 'SFCPART001143';
  const username = import.meta.env.VITE_SF_USER || 'GLA_USER_1';
  const password = import.meta.env.VITE_SF_PASS || 'Fjvezb333@';
  
  // Format: username@company:password
  const credentials = `${username}@${company}:${password}`;
  return `Basic ${btoa(credentials)}`;
};

/**
 * Fetches user or position data from SuccessFactors.
 * Iterates using $skip to retrieve up to 500 rows in pages of 100.
 * 
 * @param {string} entity - 'User' | 'Position'
 * @param {Object} [options] - Optional settings
 * @param {string} [options.filter] - OData filter string
 * @returns {Promise<{ data: Array, totalCount: number, error: string|null }>}
 */
export async function fetchEntityData(entity, options = {}) {
  const maxRows = 5000;
  const pageSize = 100;
  let allResults = [];
  let skip = 0;
  
  try {
    const authHeader = getAuthHeader();
    
    // Auto-exclude test records with "N/A" location values to preserve clean analytics
    let filterStr = "location ne 'N/A'";
    if (options.filter) {
      filterStr = `(${options.filter}) and (location ne 'N/A')`;
    }
    
    // We run a skip loop to fetch pages up to maxRows
    while (allResults.length < maxRows) {
      const params = {
        $top: pageSize,
        $skip: skip,
        $format: 'json',
        $filter: filterStr,
      };
      
      const response = await axios.get(`${BASE_URL}/${entity}`, {
        headers: {
          'Authorization': authHeader,
          'Accept': 'application/json',
        },
        params: params,
      });
      
      const results = response.data?.d?.results;
      
      // If no results or not an array, break out of loop
      if (!results || !Array.isArray(results)) {
        break;
      }
      
      allResults = [...allResults, ...results];
      
      // If we received fewer results than the page size, it means we hit the end
      if (results.length < pageSize) {
        break;
      }
      
      skip += pageSize;
    }
    
    // Cap results at maxRows
    const slicedData = allResults.slice(0, maxRows);
    
    return {
      data: slicedData,
      totalCount: slicedData.length,
      error: null,
    };
  } catch (error) {
    console.error(`Error fetching ${entity} data:`, error);
    const errorMessage = error.response?.data?.error?.message?.value || error.message || 'Unknown network error';
    return {
      data: [],
      totalCount: 0,
      error: errorMessage,
    };
  }
}

/**
 * Returns hardcoded field metadata for the User entity.
 * @returns {Array<Object>}
 */
export function fetchUserFields() {
  return [
    { key: 'userId', label: 'User ID', type: 'string', categorical: true },
    { key: 'firstName', label: 'First Name', type: 'string', categorical: false },
    { key: 'lastName', label: 'Last Name', type: 'string', categorical: false },
    { key: 'email', label: 'Email', type: 'string', categorical: false },
    { key: 'department', label: 'Department', type: 'string', categorical: true },
    { key: 'division', label: 'Division', type: 'string', categorical: true },
    { key: 'location', label: 'Location', type: 'string', categorical: true },
    { key: 'jobCode', label: 'Job Code', type: 'string', categorical: true },
    { key: 'jobTitle', label: 'Job Title', type: 'string', categorical: true },
    { key: 'country', label: 'Country', type: 'string', categorical: true },
    { key: 'gender', label: 'Gender', type: 'string', categorical: true },
    { key: 'employmentType', label: 'Employment Type', type: 'string', categorical: true },
    { key: 'salary', label: 'Salary', type: 'number', categorical: false },
    { key: 'timeZone', label: 'Time Zone', type: 'string', categorical: true },
  ];
}

/**
 * Returns hardcoded field metadata for the Position entity.
 * @returns {Array<Object>}
 */
export function fetchPositionFields() {
  return [
    { key: 'code', label: 'Position Code', type: 'string', categorical: true },
    { key: 'externalName_en_US', label: 'Position Name', type: 'string', categorical: false },
    { key: 'department', label: 'Department', type: 'string', categorical: true },
    { key: 'location', label: 'Location', type: 'string', categorical: true },
    { key: 'jobLevel', label: 'Job Level', type: 'string', categorical: true },
    { key: 'type', label: 'Type', type: 'string', categorical: true },
    { key: 'status', label: 'Status', type: 'string', categorical: true },
    { key: 'payGrade', label: 'Pay Grade', type: 'string', categorical: true },
    { key: 'regularTemporary', label: 'Regular/Temporary', type: 'string', categorical: true },
    { key: 'targetFTE', label: 'Target FTE', type: 'number', categorical: false },
  ];
}
