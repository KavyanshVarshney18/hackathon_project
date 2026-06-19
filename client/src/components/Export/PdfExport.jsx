import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, CheckCircle2, XCircle, Loader2, ChevronDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { formatAggregationLabel } from '../../services/aggregationService';

/**
 * PdfExport component to export reports containing the chart and optionally the full table.
 */
export default function PdfExport({
  chartRef,
  tableData = [],
  chartConfig,
  fieldMetadata = [],
  entityName = 'User',
  aggregatedData = [],
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'generating' | 'success' | 'error'
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Success toast timeout
  useEffect(() => {
    if (status === 'success' || status === 'error') {
      const timer = setTimeout(() => {
        setStatus('idle');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleExport = async (includeTable = false) => {
    if (!chartRef || !chartRef.current) {
      setStatus('error');
      return;
    }

    setIsOpen(false);
    setStatus('generating');

    try {
      const container = chartRef.current;
      
      // Save original container styles
      const originalBg = container.style.backgroundColor;
      const originalBorder = container.style.borderColor;

      // Make backgrounds explicitly white for clear canvas rendering
      container.style.backgroundColor = '#ffffff';
      container.style.borderColor = '#ffffff';

      // Recharts uses white/light-gray text and lines by default which are invisible on white.
      // We temporarily find all texts and grids inside chartRef SVGs and paint them dark gray.
      const textElements = container.querySelectorAll('text');
      const originalFills = [];
      textElements.forEach((el, i) => {
        originalFills[i] = el.getAttribute('fill') || el.style.fill;
        el.style.fill = '#1F2937';
        el.setAttribute('fill', '#1F2937');
      });

      const gridLines = container.querySelectorAll('.recharts-cartesian-grid-horizontal line, .recharts-cartesian-grid-vertical line');
      const originalGrids = [];
      gridLines.forEach((el, i) => {
        originalGrids[i] = el.getAttribute('stroke') || el.style.stroke;
        el.style.stroke = '#E5E7EB';
        el.setAttribute('stroke', '#E5E7EB');
      });

      // Capture PNG with html2canvas
      const canvas = await html2canvas(container, {
        backgroundColor: '#ffffff',
        scale: 2, // Double resolution for prints
        useCORS: true,
      });

      // Restore styling of container and charts immediately
      container.style.backgroundColor = originalBg;
      container.style.borderColor = originalBorder;

      textElements.forEach((el, i) => {
        if (originalFills[i]) {
          el.style.fill = originalFills[i];
          el.setAttribute('fill', originalFills[i]);
        } else {
          el.style.fill = '';
          el.removeAttribute('fill');
        }
      });

      gridLines.forEach((el, i) => {
        if (originalGrids[i]) {
          el.style.stroke = originalGrids[i];
          el.setAttribute('stroke', originalGrids[i]);
        } else {
          el.style.stroke = '';
          el.removeAttribute('stroke');
        }
      });

      // Initialize jsPDF in landscape A4 (297mm x 210mm)
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const timestamp = new Date().toLocaleString();
      const dateOnly = new Date().toLocaleDateString();

      // Find descriptive names
      const groupFieldObj = fieldMetadata.find(f => f.key === chartConfig.groupByField);
      const aggFieldObj = fieldMetadata.find(f => f.key === chartConfig.aggregationField);
      const groupByLabel = groupFieldObj ? groupFieldObj.label : chartConfig.groupByField || 'Field';
      const aggFieldLabel = aggFieldObj ? aggFieldObj.label : '';
      const aggregationLabel = formatAggregationLabel(chartConfig.aggregation, aggFieldLabel);

      // --- PAGE 1: Chart and Statistics ---
      // 1. Draw top dark header bar
      pdf.setFillColor(15, 17, 23); // #0F1117
      pdf.rect(0, 0, 297, 25, 'F');

      // Title & Date on header
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(16);
      pdf.text('HR Analytics Report', 15, 16);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text(dateOnly, 282, 16, { align: 'right' });

      // Subtitle below header
      pdf.setTextColor(31, 41, 55); // #1F2937
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text(`${entityName} Reporting — ${groupByLabel} by ${aggregationLabel}`, 15, 35);

      // Add Chart image
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 15, 45, 165, 100);

      // Stats table on the right side
      pdf.setTextColor(17, 24, 39); // #111827
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Category Details (Top 10)', 195, 45);
      
      pdf.setFontSize(9);
      pdf.text('Group', 195, 52);
      pdf.text('Value', 270, 52, { align: 'right' });
      pdf.setDrawColor(209, 213, 219); // #D1D5DB
      pdf.line(195, 54, 282, 54);

      pdf.setFont('helvetica', 'normal');
      let statY = 60;
      aggregatedData.slice(0, 10).forEach(item => {
        const truncatedName = item.name.length > 25 ? item.name.substring(0, 22) + '...' : item.name;
        const valString = typeof item.value === 'number' ? item.value.toLocaleString() : String(item.value);
        
        pdf.text(truncatedName, 195, statY);
        pdf.text(valString, 282, statY, { align: 'right' });
        statY += 7;
      });

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(156, 163, 175); // #9CA3AF
      pdf.text(`Generated by HR Analytics · ${timestamp}`, 15, 200);
      pdf.text('Page 1 of ' + (includeTable && tableData.length > 0 ? '2' : '1'), 282, 200, { align: 'right' });

      // --- PAGE 2: Dataset table (optional) ---
      if (includeTable && tableData.length > 0) {
        pdf.addPage();

        // Draw top dark header bar
        pdf.setFillColor(15, 17, 23);
        pdf.rect(0, 0, 297, 25, 'F');

        // Header titles
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.text('HR Analytics Report', 15, 16);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.text(dateOnly, 282, 16, { align: 'right' });

        // Section Title
        pdf.setTextColor(31, 41, 55);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text(`Detailed Record View — ${entityName} Dataset (Top 20 rows)`, 15, 35);

        // Render Table Columns
        const visibleCols = fieldMetadata.slice(0, 6); // Take top 6 fields to prevent layout wrapping
        
        pdf.setTextColor(55, 65, 81);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        
        let colX = 15;
        visibleCols.forEach(col => {
          pdf.text(col.label, colX, 45);
          colX += 45; // Width spacing
        });
        
        pdf.setDrawColor(209, 213, 219);
        pdf.line(15, 47, 282, 47);

        // Render rows
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(17, 24, 39);
        let rowY = 53;
        
        tableData.slice(0, 20).forEach(row => {
          let cellX = 15;
          visibleCols.forEach(col => {
            let cellValue = row[col.key];
            if (cellValue === null || cellValue === undefined) {
              cellValue = '—';
            } else if (typeof cellValue === 'boolean') {
              cellValue = cellValue ? 'Yes' : 'No';
            }
            
            let valStr = String(cellValue);
            if (valStr.length > 22) {
              valStr = valStr.substring(0, 20) + '...';
            }
            pdf.text(valStr, cellX, rowY);
            cellX += 45;
          });
          rowY += 7;
        });

        // Dataset note
        pdf.setFont('helvetica', 'italic');
        pdf.setFontSize(8.5);
        pdf.setTextColor(107, 114, 128);
        pdf.text(`Full dataset: ${tableData.length} records. Showing top 20 records in this view.`, 15, rowY + 3);

        // Footer
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        pdf.text(`Generated by HR Analytics · ${timestamp}`, 15, 200);
        pdf.text('Page 2 of 2', 282, 200, { align: 'right' });
      }

      // Save PDF
      pdf.save(`hr_analytics_report_${entityName.toLowerCase()}_${Date.now()}.pdf`);
      setStatus('success');
    } catch (error) {
      console.error('PDF Generation failed:', error);
      setStatus('error');
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={status === 'generating'}
        className="flex items-center gap-1.5 px-3 py-2 bg-surface-2 hover:bg-surface-2/80 text-text border border-border hover:border-text-muted/40 text-xs font-heading font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 select-none"
      >
        {status === 'generating' ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
            <span>Generating PDF...</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
            <ChevronDown className="w-3 h-3 text-text-muted" />
          </>
        )}
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-48 bg-surface-2 border border-border rounded-xl shadow-2xl overflow-hidden py-1 z-30 animate-[fadeIn_0.15s_ease-out]">
          <button
            onClick={() => handleExport(false)}
            className="flex items-center gap-2 w-full text-left px-3.5 py-2.5 text-xs text-text hover:bg-accent/10 hover:text-accent font-heading font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Chart only
          </button>
          <button
            onClick={() => handleExport(true)}
            className="flex items-center gap-2 w-full text-left px-3.5 py-2.5 text-xs text-text hover:bg-accent/10 hover:text-accent font-heading font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Chart + Data Table
          </button>
        </div>
      )}

      {/* Success Toast */}
      {status === 'success' && (
        <div className="fixed bottom-5 right-5 bg-success border border-success/30 shadow-2xl text-white text-xs font-heading font-semibold rounded-xl px-4 py-3.5 flex items-center gap-2.5 z-50 animate-[slideUp_0.2s_ease-out]">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span>PDF downloaded successfully</span>
        </div>
      )}

      {/* Error Toast */}
      {status === 'error' && (
        <div className="fixed bottom-5 right-5 bg-danger border border-danger/30 shadow-2xl text-white text-xs font-heading font-semibold rounded-xl px-4 py-3.5 flex items-center gap-2.5 z-50 animate-[slideUp_0.2s_ease-out]">
          <XCircle className="w-5 h-5 text-white" />
          <span>Export failed &mdash; try again</span>
        </div>
      )}
    </div>
  );
}
