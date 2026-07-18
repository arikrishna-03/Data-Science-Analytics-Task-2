import React, { useState, useMemo } from 'react';
import { HelpCircle, Percent, Users } from 'lucide-react';
import { DashboardData } from '../types';
import { generateCohortData } from '../utils/cohortEngine';

interface CohortGridProps {
  data: DashboardData;
}

export const CohortGrid: React.FC<CohortGridProps> = ({ data }) => {
  const [displayType, setDisplayType] = useState<'percent' | 'count'>('percent');
  const [maxMonths, setMaxMonths] = useState<number>(12);

  const cohortData = useMemo(() => {
    return generateCohortData(data.filteredData, data.mapping, maxMonths);
  }, [data.filteredData, data.mapping, maxMonths]);

  // Helper to format cohort label, e.g. "2023-01" -> "Jan 2023"
  const formatCohortLabel = (label: string): string => {
    const parts = label.split('-');
    if (parts.length !== 2) return label;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[monthIdx]} ${year}`;
  };

  // Generate color styling for heatmap cell
  const getCellBg = (rate: number, isEligible: boolean) => {
    if (!isEligible) return { backgroundColor: 'transparent' };
    
    // Saturated Electric Indigo is hsl(243, 75%, 59%)
    // Let's create an opacity gradient from 0.05 to 0.95 based on retention rate
    const opacity = 0.05 + (rate / 100) * 0.9;
    return {
      backgroundColor: `rgba(79, 70, 229, ${opacity})`,
    };
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm space-y-4" id="cohorts">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Cohort Retention Heatmap
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Cohort groupings by month of signup (simulated based on tenure if signup dates are not provided).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Max Months Selector */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-[4px] p-0.5 text-xs">
            <button
              onClick={() => setMaxMonths(12)}
              className={`px-2.5 py-1 rounded-[3px] font-semibold transition-all select-none cursor-pointer ${
                maxMonths === 12
                  ? 'bg-white shadow-sm border border-slate-200 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              12 Months
            </button>
            <button
              onClick={() => setMaxMonths(24)}
              className={`px-2.5 py-1 rounded-[3px] font-semibold transition-all select-none cursor-pointer ${
                maxMonths === 24
                  ? 'bg-white shadow-sm border border-slate-200 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              24 Months
            </button>
          </div>

          {/* Toggle Type */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-[4px] p-0.5 text-xs">
            <button
              onClick={() => setDisplayType('percent')}
              className={`p-1 px-2.5 rounded-[3px] font-semibold flex items-center gap-1 select-none cursor-pointer ${
                displayType === 'percent'
                  ? 'bg-white shadow-sm border border-slate-200 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              <Percent className="w-3.5 h-3.5" />
              <span>Rate</span>
            </button>
            <button
              onClick={() => setDisplayType('count')}
              className={`p-1 px-2.5 rounded-[3px] font-semibold flex items-center gap-1 select-none cursor-pointer ${
                displayType === 'count'
                  ? 'bg-white shadow-sm border border-slate-200 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Users</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid Heatmap Container */}
      <div className="overflow-x-auto border border-slate-200 rounded-[4px] bg-slate-50/50">
        <table className="w-full text-left border-collapse text-xs select-none">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-center">
              <th className="px-4 py-3 text-left font-bold min-w-[100px] border-r border-slate-200">Cohort Month</th>
              <th className="px-3 py-3 font-bold min-w-[65px] border-r border-slate-200">Size</th>
              {Array.from({ length: maxMonths + 1 }).map((_, mIdx) => (
                <th key={mIdx} className="px-1 py-3 font-bold min-w-[55px] text-center">
                  M{mIdx}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-center">
            {cohortData.map((row) => (
              <tr key={row.cohortName} className="hover:bg-slate-100/40 transition-colors">
                {/* Cohort Name */}
                <td className="px-4 py-3 font-semibold text-slate-800 text-left border-r border-slate-200">
                  {formatCohortLabel(row.cohortName)}
                </td>
                
                {/* Cohort Size */}
                <td className="px-3 py-3 font-semibold text-slate-600 border-r border-slate-200 bg-white">
                  {row.cohortSize.toLocaleString()}
                </td>

                {/* Monthly Cells */}
                {row.retentionRates.map((rate, mIdx) => {
                  const eligibleCount = row.eligibleCounts[mIdx];
                  const activeCount = row.activeCounts[mIdx];
                  const isEligible = eligibleCount > 0;

                  const bgStyle = getCellBg(rate, isEligible);

                  // Set text color dynamically for contrast
                  // For high rates, background is dark indigo, so text should be white
                  const textClass = !isEligible
                    ? 'text-slate-350'
                    : rate > 52
                    ? 'text-white font-semibold'
                    : 'text-slate-800 font-medium';

                  return (
                    <td 
                      key={mIdx} 
                      className={`px-1 py-2.5 transition-all text-[10px] duration-150 border-r border-slate-100 last:border-r-0 ${textClass}`}
                      style={bgStyle}
                      title={
                        isEligible 
                          ? `${activeCount} active / ${eligibleCount} eligible users in Month ${mIdx} (${rate}% retention)` 
                          : `No data for Month ${mIdx} (cohort observation window is only ${row.retentionRates.length - 1} months)`
                      }
                    >
                      {isEligible ? (
                        displayType === 'percent' ? (
                          `${rate.toFixed(0)}%`
                        ) : (
                          activeCount.toLocaleString()
                        )
                      ) : (
                        '-'
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}

            {cohortData.length === 0 && (
              <tr>
                <td colSpan={maxMonths + 3} className="px-5 py-12 text-center text-slate-400 font-semibold bg-white">
                  No cohort records available. Please upload a dataset with valid tenure.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cohort Help Box */}
      <div className="flex gap-2.5 bg-slate-50 border border-slate-200 rounded-[4px] p-3.5 text-xs text-slate-550">
        <HelpCircle className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-slate-700">How to read this cohort report:</p>
          <p className="leading-relaxed">
            Each row represents a customer signup month. Cell columns (<strong className="text-slate-700">M0</strong>, <strong className="text-slate-700">M1</strong>, etc.) represent elapsed months since signup. 
            A cell rate of <strong className="text-slate-700">80% in M3</strong> means that out of all customers who joined in that cohort and have been with the platform for at least 3 months, 80% survived and completed Month 3. 
            Hyphens (<strong className="text-slate-400">-</strong>) denote future months that have not yet elapsed for that cohort (censored data).
          </p>
        </div>
      </div>
    </div>
  );
};
