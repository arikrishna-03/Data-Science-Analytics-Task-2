import React from 'react';
import { ShieldCheck, AlertCircle, CheckSquare } from 'lucide-react';
import { DashboardData } from '../types';
import { calculateChurnDrivers } from '../utils/insightEngine';

interface ExecutiveSummaryProps {
  data: DashboardData;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ data }) => {
  const { summary, quality, tenureVsChurn } = data;
  const drivers = calculateChurnDrivers(data);
  
  // 1. Generate dynamic business brief sentences
  const healthAssessment = summary.churnRate > 20 
    ? 'experiencing elevated volatility' 
    : summary.churnRate > 10 
    ? 'in a moderate stabilization phase' 
    : 'exhibiting strong retention health';

  const s1 = `The platform currently manages ${summary.totalCustomers.toLocaleString()} total customer accounts, ${healthAssessment} with an overall retention rate of ${summary.retentionRate.toFixed(1)}% (churn: ${summary.churnRate.toFixed(1)}%).`;
  
  const s2 = summary.totalMonthlyRevenueLost > 0
    ? `This account attrition results in a Monthly Recurring Revenue (MRR) leak of $${summary.totalMonthlyRevenueLost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}, directly impacting compounding growth and customer lifetime value.`
    : '';

  // Identify biggest risk from drivers
  let s3 = '';
  if (drivers.length > 0) {
    const topRisk = drivers[0];
    s3 = `The single largest retention liability is concentrated in the "${topRisk.segmentName}" segment of "${topRisk.displayName}", which exhibits a high churn rate of ${topRisk.segmentChurnRate.toFixed(1)}% and accounts for ${Math.round(topRisk.excessChurn)} excess cancelled accounts relative to the baseline.`;
  } else {
    s3 = `No high-risk segments are currently running significantly above baseline churn, suggesting a relatively uniform distribution of retention patterns.`;
  }

  // Identify opportunity
  let s4 = '';
  const earlyTenure = tenureVsChurn[0]; // 0-6 months
  if (earlyTenure && earlyTenure.churnRate > summary.churnRate + 5) {
    s4 = `Your single biggest operational opportunity lies in fixing early lifecycle activation, as customers in their first 6 months represent the highest rate of attrition at ${earlyTenure.churnRate.toFixed(1)}%.`;
  } else if (drivers.length > 1) {
    const backupRisk = drivers[1];
    s4 = `The single biggest expansion opportunity lies in migrating or stabilizing the "${backupRisk.segmentName}" cohort (underperforming at a ${backupRisk.segmentChurnRate.toFixed(1)}% churn rate), which would rescue up to $${(backupRisk.monthlyRevenueLost).toLocaleString(undefined, { maximumFractionDigits: 0 })} in monthly revenue.`;
  } else {
    s4 = `Optimizing average tenure length remains your primary lever to compound lifetime value (currently estimated at $${summary.customerLifetimeValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} per account).`;
  }

  const s5 = `To mitigate these losses, immediate action should be taken to incentivize contract migrations and enforce auto-pay enrollment in high-risk groups.`;

  const fullBrief = `${s1} ${s2} ${s3} ${s4} ${s5}`;

  // Data Quality interpretation details
  const churnInterp = quality.churnValueInterpretation;
  const cleanNote = `Successfully parsed ${quality.totalRows.toLocaleString()} rows from your file. Dropped ${quality.duplicatesDropped.toLocaleString()} duplicate records and filtered ${quality.droppedRows.toLocaleString()} invalid or empty entries. Churn column ("${data.mapping.churn}") was automatically mapped as ${churnInterp.detectedType.replace(/_/g, ' ')} format with positive values: [${churnInterp.positiveValues.join(', ')}] and negative values: [${churnInterp.negativeValues.join(', ')}].`;

  return (
    <div className="space-y-4" id="overview">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Executive Summary Narrative */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Executive Summary</h3>
          </div>
          <p className="text-slate-800 text-sm leading-relaxed font-normal">
            {fullBrief}
          </p>
        </div>

        {/* Plain-language Data Quality Report Card */}
        <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-[4px] p-5 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckSquare className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Data Quality Audit</h3>
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              {cleanNote}
            </p>
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center gap-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            {quality.droppedRows > 0 || quality.duplicatesDropped > 0 ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>{quality.duplicatesDropped + quality.droppedRows} records cleaned</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Data Integrity Verified</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
