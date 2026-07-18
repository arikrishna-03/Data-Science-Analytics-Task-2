import React from 'react';
import { AlertOctagon } from 'lucide-react';
import { DashboardData } from '../types';
import { calculateChurnDrivers } from '../utils/insightEngine';

interface ChurnDriversProps {
  data: DashboardData;
}

export const ChurnDrivers: React.FC<ChurnDriversProps> = ({ data }) => {
  const drivers = calculateChurnDrivers(data);
  const baselineRate = data.summary.churnRate;

  return (
    <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm space-y-4" id="drivers">
      <div>
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          Ranked Churn Drivers
        </h3>
        <p className="text-xs text-slate-550 mt-0.5">
          Segmentation cards ranked by business impact (excess churned accounts over baseline, weighted by size).
        </p>
      </div>

      <div className="space-y-3">
        {drivers.slice(0, 5).map((driver, idx) => {
          const mrrLeak = driver.monthlyRevenueLost;
          const churnGap = driver.segmentChurnRate - baselineRate;

          return (
            <div 
              key={idx}
              className="border border-slate-200 rounded-[4px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white hover:border-slate-350 transition-colors"
            >
              {/* Rank and Name */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-xs font-bold text-rose-600 flex-shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm">{driver.segmentName}</span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-[2px]">
                      {driver.displayName}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>Segment Size: <strong className="text-slate-700">{driver.segmentSize.toLocaleString()} users</strong></span>
                    <span>•</span>
                    <span className="text-rose-600 font-medium">Churn Rate: {driver.segmentChurnRate.toFixed(1)}%</span>
                    <span>•</span>
                    <span>Overall Baseline: {baselineRate.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Impact stats */}
              <div className="flex items-center gap-6 self-end md:self-auto">
                {/* Churn Gap Visual */}
                <div className="hidden lg:flex flex-col items-end w-28">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Churn Gap</span>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div 
                      className="bg-rose-500 h-full rounded-full"
                      style={{ width: `${Math.min(100, (driver.segmentChurnRate / baselineRate) * 30)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-rose-600 font-bold mt-1">
                    +{churnGap.toFixed(1)}% deviation
                  </span>
                </div>

                {/* Excess Churn count */}
                <div className="text-right">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Excess Attrition</span>
                  <span className="text-sm font-extrabold text-rose-600 block mt-0.5">
                    +{Math.round(driver.excessChurn)} accounts
                  </span>
                  <span className="text-[10px] text-slate-450 block">Over baseline</span>
                </div>

                {/* MRR at risk */}
                <div className="text-right border-l border-slate-200 pl-6 w-24">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">MRR Losted</span>
                  <span className="text-sm font-extrabold text-slate-800 block mt-0.5">
                    ${mrrLeak.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[10px] text-slate-450 block">in segment</span>
                </div>
              </div>
            </div>
          );
        })}

        {drivers.length === 0 && (
          <div className="border border-slate-200 rounded-[4px] p-6 text-center text-xs text-slate-450 flex flex-col items-center justify-center gap-2 bg-slate-50">
            <AlertOctagon className="w-5 h-5 text-slate-400" />
            <p className="font-semibold">No significant churn drivers detected.</p>
            <p>Your segment churn rates are all in line with or below the baseline average.</p>
          </div>
        )}
      </div>
    </div>
  );
};
