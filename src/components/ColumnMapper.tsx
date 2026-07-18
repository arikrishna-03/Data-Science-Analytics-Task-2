import React, { useState, useEffect } from 'react';
import { Columns, Settings2, CheckCircle2, ChevronRight } from 'lucide-react';
import { ColumnMapping } from '../types';

interface ColumnMapperProps {
  headers: string[];
  previewRows: any[];
  detectedMapping: ColumnMapping;
  onConfirmMapping: (mapping: ColumnMapping) => void;
  onCancel: () => void;
}

export const ColumnMapper: React.FC<ColumnMapperProps> = ({
  headers,
  previewRows,
  detectedMapping,
  onConfirmMapping,
  onCancel,
}) => {
  const [mapping, setMapping] = useState<ColumnMapping>({ ...detectedMapping });
  const [selectedCategorical, setSelectedCategorical] = useState<string[]>([...detectedMapping.categorical]);

  // Sync if props change
  useEffect(() => {
    setMapping({ ...detectedMapping });
    setSelectedCategorical([...detectedMapping.categorical]);
  }, [detectedMapping]);

  const handleFieldChange = (role: keyof Omit<ColumnMapping, 'categorical'>, value: string) => {
    setMapping((prev) => ({
      ...prev,
      [role]: value,
    }));

    // If we select a column for a core metric role, remove it from categorical options
    if (value) {
      setSelectedCategorical((prev) => prev.filter((col) => col !== value));
    }
  };

  const toggleCategorical = (column: string) => {
    setSelectedCategorical((prev) => {
      if (prev.includes(column)) {
        return prev.filter((c) => c !== column);
      } else {
        // Exclude currently mapped core columns
        if (
          column === mapping.customerId ||
          column === mapping.churn ||
          column === mapping.tenure ||
          column === mapping.monthlyCharges ||
          column === mapping.totalCharges ||
          column === mapping.signupDate
        ) {
          return prev;
        }
        return [...prev, column];
      }
    });
  };

  const handleConfirm = () => {
    onConfirmMapping({
      ...mapping,
      categorical: selectedCategorical,
    });
  };

  // Helper to check if mapping is valid
  const isValid = !!(mapping.churn && mapping.tenure && mapping.monthlyCharges);

  return (
    <div className="max-w-6xl mx-auto my-6 px-4 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-650" />
            Mapping Settings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Identify how data fields map to system variables. Red outlines highlight required properties.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="w-fit px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-[3px] transition-colors select-none cursor-pointer"
        >
          Cancel Upload
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Mapping Controls */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-2 flex items-center gap-1.5 uppercase tracking-wider">
            <Columns className="w-4 h-4 text-indigo-650" />
            Field Schema Mapping
          </h3>

          {/* Customer ID */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Customer ID Column
            </label>
            <select
              value={mapping.customerId}
              onChange={(e) => handleFieldChange('customerId', e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors"
            >
              <option value="">-- Autogenerate Unique IDs --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Churn Flag (Required) */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Churn Status Column <span className="text-rose-500">*</span></span>
              {mapping.churn && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
            </label>
            <select
              value={mapping.churn}
              onChange={(e) => handleFieldChange('churn', e.target.value)}
              className={`w-full bg-white border focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors ${
                mapping.churn ? 'border-slate-200' : 'border-rose-300 bg-rose-50/10'
              }`}
            >
              <option value="">-- Select Churn Flag --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Tenure (Required) */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Tenure (Months) Column <span className="text-rose-500">*</span></span>
              {mapping.tenure && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
            </label>
            <select
              value={mapping.tenure}
              onChange={(e) => handleFieldChange('tenure', e.target.value)}
              className={`w-full bg-white border focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors ${
                mapping.tenure ? 'border-slate-200' : 'border-rose-300 bg-rose-50/10'
              }`}
            >
              <option value="">-- Select Tenure Months --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Monthly Charges (Required) */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Monthly Charge Column <span className="text-rose-500">*</span></span>
              {mapping.monthlyCharges && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
            </label>
            <select
              value={mapping.monthlyCharges}
              onChange={(e) => handleFieldChange('monthlyCharges', e.target.value)}
              className={`w-full bg-white border focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors ${
                mapping.monthlyCharges ? 'border-slate-200' : 'border-rose-300 bg-rose-50/10'
              }`}
            >
              <option value="">-- Select Billing Amount --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Total Charges */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Total Charge Column (Optional)
            </label>
            <select
              value={mapping.totalCharges}
              onChange={(e) => handleFieldChange('totalCharges', e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors"
            >
              <option value="">-- Auto-compute (Tenure &times; Monthly) --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Signup Date (New Date support) */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Signup Date Column (Optional)
            </label>
            <select
              value={mapping.signupDate}
              onChange={(e) => handleFieldChange('signupDate', e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-[3px] px-3 py-1.5 text-xs text-slate-800 outline-none transition-colors"
            >
              <option value="">-- Fallback: Simulate from Tenure --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleConfirm}
            disabled={!isValid}
            className="w-full mt-4 py-2.5 px-4 text-white font-bold rounded-[3px] transition-all duration-150 shadow-sm flex items-center justify-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 border border-indigo-700 select-none cursor-pointer"
          >
            Compile Dashboard
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Data Preview & Segments Selection */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Segment Selector Card */}
          <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-2 mb-3 uppercase tracking-wider">
              Category Segment Filters
            </h3>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Select columns (e.g. billing frequency, service tier, signup channel, region) to add as dashboard filters. The analyzer builds distribution and churn correlation rankings for all chosen properties.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {headers.map((header) => {
                const isCore =
                  header === mapping.customerId ||
                  header === mapping.churn ||
                  header === mapping.tenure ||
                  header === mapping.monthlyCharges ||
                  header === mapping.totalCharges ||
                  header === mapping.signupDate;

                if (isCore) return null;

                const isSelected = selectedCategorical.includes(header);

                return (
                  <button
                    key={header}
                    onClick={() => toggleCategorical(header)}
                    className={`px-2.5 py-1.5 rounded-[3px] text-xs font-medium border transition-all duration-150 select-none cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-bold'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {header}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dataset Row Preview Table */}
          <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm flex-1 flex flex-col overflow-hidden">
            <h3 className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-2 mb-3 flex items-center justify-between uppercase tracking-wider">
              <span>CSV Source Preview (First 5 Rows)</span>
              <span className="text-[9px] text-indigo-650 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-[2px] font-bold">Preview Grid</span>
            </h3>
            
            <div className="overflow-x-auto flex-1 border border-slate-200 rounded-[3px] bg-slate-50/50">
              <table className="w-full text-left border-collapse text-[10px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    {headers.map((h) => {
                      const isChurn = h === mapping.churn;
                      const isTenure = h === mapping.tenure;
                      const isMonthly = h === mapping.monthlyCharges;
                      const isTotal = h === mapping.totalCharges;
                      const isId = h === mapping.customerId;
                      const isDate = h === mapping.signupDate;

                      let label = '';
                      let labelStyle = '';
                      if (isChurn) { label = 'CHURN'; labelStyle = 'text-rose-600 bg-rose-50 border-rose-100'; }
                      else if (isTenure) { label = 'TENURE'; labelStyle = 'text-emerald-600 bg-emerald-50 border-emerald-100'; }
                      else if (isMonthly) { label = 'MONTH_COST'; labelStyle = 'text-indigo-600 bg-indigo-50 border-indigo-100'; }
                      else if (isTotal) { label = 'TOTAL_COST'; labelStyle = 'text-purple-600 bg-purple-50 border-purple-100'; }
                      else if (isId) { label = 'ID'; labelStyle = 'text-amber-600 bg-amber-50 border-amber-100'; }
                      else if (isDate) { label = 'SIGNUP'; labelStyle = 'text-sky-600 bg-sky-50 border-sky-100'; }

                      return (
                        <th key={h} className="px-3 py-2 min-w-[110px] align-middle border-r border-slate-200/60 last:border-r-0">
                          <div className="flex flex-col gap-1">
                            <span className="text-slate-700 font-bold text-xs">{h}</span>
                            {label && (
                              <span className={`px-1 py-0.5 rounded-[2px] text-[8px] w-fit font-extrabold border text-center ${labelStyle}`}>
                                {label}
                              </span>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-650 bg-white">
                  {previewRows.slice(0, 5).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                      {headers.map((h) => (
                        <td key={h} className="px-3 py-2 border-r border-slate-200/40 last:border-r-0 truncate max-w-[140px]">
                          {row[h] !== undefined && row[h] !== null ? String(row[h]) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
