import React, { createContext, useContext, useReducer } from 'react';

// Create Data Context
const DataContext = createContext(null);

// Initial state definition
const initialState = {
  entity: 'User', // 'User' | 'Position'
  rawData: [],
  filteredData: [],
  columns: [],
  isLoading: false,
  error: null,
  filters: [],
  chartConfig: {
    chartType: 'bar',
    groupByField: '',
    aggregation: 'count',
    aggregationField: '',
  },
  aggregatedData: [],
  totalFetched: 0,
  cache: {
    User: null,
    Position: null,
  },
};

// Reducer function to handle state updates
function dataReducer(state, action) {
  switch (action.type) {
    case 'SET_ENTITY':
      return {
        ...initialState,
        entity: action.payload,
        cache: state.cache, // preserve the cache!
      };
      
    case 'SET_DATA': {
      const updatedCache = {
        ...state.cache,
        [state.entity]: {
          rawData: action.payload.rawData,
          filteredData: action.payload.filteredData || action.payload.rawData,
          columns: action.payload.columns || [],
          lastFetched: action.payload.lastFetched,
        },
      };
      return {
        ...state,
        rawData: action.payload.rawData,
        filteredData: action.payload.filteredData || action.payload.rawData,
        columns: action.payload.columns || [],
        totalFetched: action.payload.rawData.length,
        isLoading: false,
        error: null,
        cache: updatedCache,
      };
    }
    
    case 'RESTORE_FROM_CACHE': {
      const restored = state.cache[action.payload.entity];
      return {
        ...state,
        entity: action.payload.entity,
        rawData: restored.rawData,
        filteredData: restored.filteredData,
        columns: restored.columns,
        totalFetched: restored.rawData.length,
        isLoading: false,
        error: null,
        filters: [], // reset filters on switch
        chartConfig: {
          chartType: 'bar',
          groupByField: '',
          aggregation: 'count',
          aggregationField: '',
        },
        aggregatedData: [],
      };
    }
      
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
      
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
      
    case 'SET_FILTERS':
      return {
        ...state,
        filters: action.payload,
      };
      
    case 'SET_CHART_CONFIG':
      return {
        ...state,
        chartConfig: {
          ...state.chartConfig,
          ...action.payload,
        },
      };
      
    case 'SET_AGGREGATED_DATA':
      return {
        ...state,
        aggregatedData: action.payload,
      };
      
    case 'RESET_DATA':
      return {
        ...state,
        rawData: [],
        filteredData: [],
        aggregatedData: [],
        filters: [],
        totalFetched: 0,
        error: null,
        chartConfig: {
          chartType: 'bar',
          groupByField: '',
          aggregation: 'count',
          aggregationField: '',
        },
      };
      
    default:
      console.warn(`Unhandled action type: ${action.type}`);
      return state;
  }
}

/**
 * Provider component to wrap the application and expose the global state.
 */
export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  
  return (
    <DataContext.Provider value={{ state, dispatch }}>
      {children}
    </DataContext.Provider>
  );
}

/**
 * Custom hook to consume the data context state and dispatcher.
 * 
 * @returns {{ state: Object, dispatch: Function }} Context object
 */
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
