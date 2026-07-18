import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Calendar, DollarSign, Clock, HelpCircle } from 'lucide-react';
import { DashboardData } from '../types';

interface LifetimeAnalysisProps {
  data: DashboardData;
}

export const LifetimeAnalysis: React.FC<LifetimeAnalysisProps> = ({ data }) => {
  const { summary, tenureVsChurn } = data;

  // Calculate the percentage of total churn represented by each tenure bin
  // (to answer the core question: "are people leaving early or late?")
  const distributionData = useMemo(() => {
    const totalChurned = summary.churnedCustomers;
    if (totalChurned === 0) return [];

    return tenureVsChurn.map((bin) => {
      const shareOfChurn = (bin.churnCount / totalChurned) * 100;
      return {
        binName: bin.tenureBin,
        share: Number(shareOfChurn.toFixed(1)),
        count: bin.churnCount,
        rate: Number(bin.churnRate.toFixed(1)),
      };
    });
  }, [tenureVsChurn, summary.churnedCustomers]);

  // Determine the primary dropoff period (the bin with the highest share of churn)
  const primaryDropoff = useMemo(() => {
    if (distributionData.length === 0) return 'N/A';
    const sorted = [...distributionData].sort((a, b) => b.share - a.share);
    return sorted[0].binName;
  }, [distributionData]);

  return (
    <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm space-y-6" id="lifetime">
      {/* Title */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          Customer Lifetime & Value Analysis
        </h3>
        <p className="text-xs text-slate-550 mt-0.5">
          Detailed metrics showing how long accounts stay active and where the highest drop-off rate occurs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Statistics Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-slate-200 rounded-[4px] p-4 bg-slate-50 space-y-3 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Tenure Summary</h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Average Lifetime
                </span>
                <span className="font-bold text-slate-800 text-sm">
                  {summary.avgTenure.toFixed(1)} Months
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Primary Drop-off Window
                </span>
                <span className="font-bold text-rose-600 text-sm">
                  {primaryDropoff}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                  Estimated LTV
                </span>
                <span className="font-bold text-indigo-650 text-sm">
                  ${summary.customerLifetimeValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Business Context */}
          <div className="border border-slate-200 rounded-[4px] p-4 bg-white space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
              Strategic Interpretation
            </h4>
            <p className="text-slate-650 text-xs leading-relaxed">
              If the primary drop-off window is <strong className="text-slate-800">0 - 6 Months</strong>, your business is losing accounts during activation. This usually indicates high product-adoption friction or gap-pricing. 
              If drop-off occurs later (e.g. <strong className="text-slate-800">1 - 2 Years</strong>), focus on value stagnation, competitive campaigns, or annual contract renewals.
            </p>
          </div>
        </div>

        {/* Chart Column */}
        <div className="lg:col-span-7 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 text-center mb-1">
            Distribution of Tenure at Churn (% of total churned accounts)
          </h4>
          
          <div className="h-64 w-full border border-slate-200 rounded-[4px] p-4 bg-slate-50/50">
            {distributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="binName" 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    label={{ value: '% of Churned Accounts', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#64748b', fontSize: 10, fontWeight: 500 } }}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11px' }}
                    labelClassName="font-bold text-slate-850"
                    formatter={(value: any) => [`${value}% of all churn`, 'Share']}
                  />
                  <Bar 
                    dataKey="share" 
                    fill="#4f46e5" // Saturated Electric Indigo
                    radius={[2, 2, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-400 font-semibold">
                No churn data to map.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
