import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import {
  fetchEntityData,
  fetchUserFields,
  fetchPositionFields,
} from '../api/successFactorsApi';
import { aggregateData, getCategorialFields, getNumericFields } from '../services/aggregationService';
import { prepareTableData } from '../utils/formatData';
import { buildODataFilter } from '../components/Filters/FilterPanel';

// Components
import TableToolbar from '../components/DataTable/TableToolbar';
import FilterPanel from '../components/Filters/FilterPanel';
import DataTable from '../components/DataTable/DataTable';
import ChartTypeSelector from '../components/ChartBuilder/ChartTypeSelector';
import GroupBySelector from '../components/ChartBuilder/GroupBySelector';
import AggregationSelector from '../components/ChartBuilder/AggregationSelector';
import ChartRenderer from '../components/Charts/ChartRenderer';
import PromptInput from '../components/NLP/PromptInput';
import PdfExport from '../components/Export/PdfExport';

// Icons
import { Layers, Sparkles, Filter, ChevronUp, ChevronDown, Menu, X, CheckCircle, Sun, Moon, LogOut } from 'lucide-react';

export default function Dashboard({ onLogout }) {
  const { state, dispatch } = useData();
  const [activeTab, setActiveTab] = useState('explorer'); // 'explorer' | 'chart'
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);
  
  const chartRef = useRef(null);

  // Theme Toggler state and logic
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Initial Fetch on load
  useEffect(() => {
    if (state.rawData.length === 0) {
      handleFetch(state.entity);
    }
  }, []);

  // Fetch logic
  const handleFetch = async (entityName = state.entity, filtersToUse = state.filters) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const filterString = buildODataFilter(filtersToUse);
      const { data, totalCount, error } = await fetchEntityData(entityName, { filter: filterString });
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error });
      } else {
        const flattened = prepareTableData(data);
        const fields = entityName === 'User' ? fetchUserFields() : fetchPositionFields();
        const timestamp = new Date().toLocaleTimeString();
        
        dispatch({
          type: 'SET_DATA',
          payload: {
            rawData: flattened,
            filteredData: flattened,
            columns: fields,
            lastFetched: timestamp,
          },
        });
        
        setLastFetched(timestamp);
        
        // Auto-aggregate chart if a group-by is already defined
        if (state.chartConfig.groupByField) {
          const aggregated = aggregateData(flattened, state.chartConfig);
          dispatch({ type: 'SET_AGGREGATED_DATA', payload: aggregated });
        }
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message || 'Fetch failed' });
    }
  };

  // Toggle Entity (Users vs Positions)
  const handleEntityChange = (newEntity) => {
    setIsFilterOpen(false);
    const cached = state.cache?.[newEntity];
    
    if (cached) {
      dispatch({
        type: 'RESTORE_FROM_CACHE',
        payload: { entity: newEntity },
      });
      setLastFetched(cached.lastFetched);
    } else {
      dispatch({ type: 'SET_ENTITY', payload: newEntity });
      handleFetch(newEntity, []);
    }
  };

  // Pull Data Trigger
  const handlePullData = () => {
    handleFetch(state.entity, state.filters);
  };

  // Apply filters from FilterPanel
  const handleApplyFilters = (newFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: newFilters });
    handleFetch(state.entity, newFilters);
  };

  // Apply Chart Configurations
  const handleChartConfigChange = (update) => {
    const updatedConfig = { ...state.chartConfig, ...update };
    
    // If the field array changed, make sure aggregation fields are still valid
    if (update.groupByField && update.groupByField !== state.chartConfig.groupByField) {
      // Valid transition
    }
    
    dispatch({ type: 'SET_CHART_CONFIG', payload: update });
  };

  // Calculate Aggregations
  const handleRenderChart = () => {
    if (!state.chartConfig.groupByField) return;
    const aggregated = aggregateData(state.filteredData, state.chartConfig);
    dispatch({ type: 'SET_AGGREGATED_DATA', payload: aggregated });
  };

  // NLP callback
  const handleChartGenerated = (newConfig) => {
    dispatch({ type: 'SET_CHART_CONFIG', payload: newConfig });
    // Immediately run aggregation with the new config
    const aggregated = aggregateData(state.filteredData, newConfig);
    dispatch({ type: 'SET_AGGREGATED_DATA', payload: aggregated });
  };

  // Extract categorical and numeric options from schema metadata
  const categoricalFields = getCategorialFields(state.columns);
  const numericFields = getNumericFields(state.columns);

  // Injected PDF Export button in ChartRenderer Header
  const pdfExportBtn = state.aggregatedData.length > 0 ? (
    <PdfExport
      chartRef={chartRef}
      tableData={state.filteredData}
      chartConfig={state.chartConfig}
      fieldMetadata={state.columns}
      entityName={state.entity}
      aggregatedData={state.aggregatedData}
    />
  ) : null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg text-text">
      
      {/* Top Nav (60px height) */}
      <header className="fixed top-0 left-0 right-0 h-[60px] bg-surface border-b border-border z-30 flex items-center justify-between px-6">
        {/* Left: Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-md shadow-accent/15">
            <Layers className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-heading font-bold text-lg text-text tracking-tight">
            HR Analytics
          </span>
        </div>

        {/* Center: Tabs */}
        <nav className="flex items-center h-full">
          <button
            onClick={() => setActiveTab('explorer')}
            className={`px-6 h-full font-heading font-semibold text-sm transition-all relative border-b-2 ${
              activeTab === 'explorer'
                ? 'border-accent text-text font-bold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            Data Explorer
          </button>
          <button
            onClick={() => setActiveTab('chart')}
            className={`px-6 h-full font-heading font-semibold text-sm transition-all relative border-b-2 ${
              activeTab === 'chart'
                ? 'border-accent text-text font-bold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            Chart Builder
          </button>
        </nav>

        {/* Right: Status badge & Theme toggle */}
        <div className="flex items-center gap-3">
          {/* Light/Dark Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 bg-surface-2 hover:bg-surface-2/80 border border-border hover:border-text-muted/40 text-text rounded-full cursor-pointer transition-colors shadow-sm focus:outline-none flex items-center justify-center select-none"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-warning" />
            ) : (
              <Moon className="w-4 h-4 text-accent" />
            )}
          </button>

          {/* Logout Button */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 bg-surface-2 hover:bg-danger/10 border border-border hover:border-danger/30 text-text hover:text-danger rounded-full cursor-pointer transition-colors shadow-sm focus:outline-none flex items-center justify-center select-none"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
          
          <span className="text-xs font-heading font-semibold text-text bg-surface-2 px-3 py-1 rounded-full border border-border/80">
            {state.entity === 'User' ? 'Users Dataset' : 'Positions Dataset'}
          </span>
          <div className="flex items-center gap-1.5 bg-success/10 text-success text-[10px] uppercase font-heading font-bold px-2.5 py-1 rounded-full border border-success/20">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            Connected
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="pt-[60px] flex-1 flex overflow-hidden relative">
        
        {/* Error banner */}
        {state.error && (
          <div className="fixed top-[70px] left-6 right-6 bg-danger/15 border border-danger/30 rounded-xl p-4 flex items-start justify-between gap-3 z-40 animate-[slideDown_0.20s_ease-out] shadow-2xl">
            <div className="flex-1 text-sm font-medium text-danger">
              <span className="font-bold">Error:</span> {state.error}
            </div>
            <button
              onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
              className="p-1 hover:bg-danger/10 text-danger rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LEFT CONTROL PANEL (Only on Chart Builder tab) */}
        {activeTab === 'chart' && (
          <>
            {/* Inline Left Panel (Desktop size) */}
            <aside className="w-[320px] shrink-0 bg-surface border-r border-border h-full flex flex-col overflow-y-auto max-lg:hidden p-5 gap-5">
              
              {/* Selector modules */}
              <ChartTypeSelector
                value={state.chartConfig.chartType}
                onChange={(type) => handleChartConfigChange({ chartType: type })}
              />
              
              <GroupBySelector
                fields={categoricalFields}
                value={state.chartConfig.groupByField}
                onChange={(field) => handleChartConfigChange({ groupByField: field })}
              />
              
              <AggregationSelector
                aggregation={state.chartConfig.aggregation}
                onAggregationChange={(agg) => handleChartConfigChange({ aggregation: agg })}
                aggregationField={state.chartConfig.aggregationField}
                onFieldChange={(field) => handleChartConfigChange({ aggregationField: field })}
                numericFields={numericFields}
              />
              
              <hr className="border-border/60" />

              {/* AI Assistant (Collapsible) */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setIsAiOpen(!isAiOpen)}
                  className="flex items-center justify-between text-xs font-heading font-bold uppercase tracking-wider text-text-muted hover:text-text transition-colors select-none py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent-2" />
                    AI Assistant (Beta)
                  </div>
                  {isAiOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                
                {isAiOpen && (
                  <div className="mt-1 animate-[fadeIn_0.15s_ease-out]">
                    <PromptInput
                      onChartGenerated={handleChartGenerated}
                      fieldMetadata={state.columns}
                      hasData={state.rawData.length > 0}
                    />
                  </div>
                )}
              </div>
              
              {/* Render CTA */}
              <div className="mt-auto pt-4 border-t border-border/40">
                <button
                  onClick={handleRenderChart}
                  disabled={!state.chartConfig.groupByField}
                  className="w-full py-3 font-heading font-bold text-xs bg-gradient-to-r from-accent to-accent-2 hover:opacity-95 text-white disabled:opacity-45 disabled:cursor-not-allowed rounded-xl shadow-lg cursor-pointer transition-all select-none"
                  title={!state.chartConfig.groupByField ? "Select a group-by field first" : ""}
                >
                  Render Chart
                </button>
              </div>
            </aside>

            {/* Slide-Up Drawer Panel (Mobile / Tablet size) */}
            {isMobileDrawerOpen && (
              <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setIsMobileDrawerOpen(false)}>
                <div
                  className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border rounded-t-2xl max-h-[85vh] overflow-y-auto p-5 flex flex-col gap-5 z-50 animate-[slideUp_0.25s_ease-out]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h3 className="font-heading font-bold text-base text-text">Chart Configurations</h3>
                    <button
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="p-1.5 bg-surface-2 hover:bg-surface-2/80 text-text rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <ChartTypeSelector
                    value={state.chartConfig.chartType}
                    onChange={(type) => handleChartConfigChange({ chartType: type })}
                  />
                  
                  <GroupBySelector
                    fields={categoricalFields}
                    value={state.chartConfig.groupByField}
                    onChange={(field) => handleChartConfigChange({ groupByField: field })}
                  />
                  
                  <AggregationSelector
                    aggregation={state.chartConfig.aggregation}
                    onAggregationChange={(agg) => handleChartConfigChange({ aggregation: agg })}
                    aggregationField={state.chartConfig.aggregationField}
                    onFieldChange={(field) => handleChartConfigChange({ aggregationField: field })}
                    numericFields={numericFields}
                  />
                  
                  <hr className="border-border/60" />

                  {/* AI Assistant */}
                  <div className="flex flex-col gap-2">
                    <h4 className="flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-text-muted">
                      <Sparkles className="w-3.5 h-3.5 text-accent-2" />
                      AI Assistant
                    </h4>
                    <PromptInput
                      onChartGenerated={(config) => {
                        handleChartGenerated(config);
                        setIsMobileDrawerOpen(false); // Auto close drawer on mobile for preview
                      }}
                      fieldMetadata={state.columns}
                      hasData={state.rawData.length > 0}
                    />
                  </div>
                  
                  <button
                    onClick={() => {
                      handleRenderChart();
                      setIsMobileDrawerOpen(false);
                    }}
                    disabled={!state.chartConfig.groupByField}
                    className="w-full py-3.5 mt-2 bg-accent text-white font-heading font-bold text-sm rounded-xl disabled:opacity-40"
                  >
                    Apply & Render Chart
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Drawer Trigger (Floating FAB) */}
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="lg:hidden fixed bottom-6 right-6 z-40 bg-accent hover:bg-accent/90 text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-transform duration-100 hover:scale-105"
            >
              <Menu className="w-5 h-5" />
            </button>
          </>
        )}

        {/* RIGHT DYNAMIC CONTENT AREA */}
        <main className="flex-1 h-full overflow-y-auto p-6 flex flex-col gap-4 bg-bg">
          
          {/* TAB 1: Data Explorer */}
          {activeTab === 'explorer' && (
            <div className="flex flex-col gap-4 w-full h-full animate-[fadeInUp_150ms_ease-out]">
              {/* Toolbar */}
              <TableToolbar
                entity={state.entity}
                onEntityChange={handleEntityChange}
                onFetchData={handlePullData}
                isLoading={state.isLoading}
                totalCount={state.totalFetched}
                data={state.filteredData}
                columns={state.columns}
                lastFetched={lastFetched}
                onExportCSV={null} // Let the toolbar handle internal CSV build
              />

              {/* Collapsible Filters Trigger */}
              <div className="flex items-center self-start">
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-heading font-semibold transition-all cursor-pointer select-none ${
                    isFilterOpen
                      ? 'bg-accent/15 border-accent text-accent'
                      : 'bg-surface-2 border-border text-text-muted hover:text-text'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
                  {state.filters.filter(f => f.value !== '').length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                  )}
                </button>
              </div>

              {/* Collapsible Filter Panel */}
              {isFilterOpen && (
                <div className="w-full animate-[fadeInUp_150ms_ease-out]">
                  <FilterPanel
                    columns={state.columns}
                    onApplyFilters={handleApplyFilters}
                    activeFilters={state.filters}
                  />
                </div>
              )}

              {/* Data Table */}
              <div className="flex-1 min-h-[400px]">
                <DataTable
                  data={state.filteredData}
                  columns={state.columns}
                  isLoading={state.isLoading}
                />
              </div>
            </div>
          )}

          {/* TAB 2: Chart Builder */}
          {activeTab === 'chart' && (
            <div className="flex flex-col gap-4 w-full h-full animate-[fadeInUp_150ms_ease-out]">
              
              {/* Chart Renderer preview block */}
              <div className="w-full animate-[scaleIn_200ms_ease-out]">
                <ChartRenderer
                  chartConfig={state.chartConfig}
                  aggregatedData={state.aggregatedData}
                  fieldMetadata={state.columns}
                  onRenderChart={handleRenderChart}
                  chartRef={chartRef}
                  exportButton={pdfExportBtn}
                />
              </div>
              
              {/* Helpful Hint banner */}
              <div className="mt-2 text-center">
                <p className="text-xs text-text-muted/65 font-sans leading-normal">
                  Switch to <span className="text-accent cursor-pointer hover:underline" onClick={() => setActiveTab('explorer')}>Data Explorer</span> to change or filter your dataset
                </p>
              </div>
            </div>
          )}
          
        </main>
      </div>
    </div>
  );
}
