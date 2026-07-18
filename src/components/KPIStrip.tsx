import React from 'react';
import { TrendingDown, Users, Calendar, DollarSign, Activity } from 'lucide-react';
import { DashboardData } from '../types';

interface KPIStripProps {
  data: DashboardData;
}

export const KPIStrip: React.FC<KPIStripProps> = ({ data }) => {
  const { summary } = data;

  const kpis = [
    {
      title: 'Overall Churn Rate',
      value: `${summary.churnRate.toFixed(1)}%`,
      description: `${summary.churnedCustomers.toLocaleString()} churned accounts`,
      icon: TrendingDown,
      isPrimary: true, // Highlighted with Electric Indigo
    },
    {
      title: 'Retention Rate',
      value: `${summary.retentionRate.toFixed(1)}%`,
      description: `${summary.activeCustomers.toLocaleString()} active accounts`,
      icon: Activity,
      isPrimary: false,
    },
    {
      title: 'Average Tenure',
      value: `${summary.avgTenure.toFixed(1)} mo`,
      description: 'Mean customer duration',
      icon: Calendar,
      isPrimary: false,
    },
    {
      title: 'MRR Leakage',
      value: `$${summary.totalMonthlyRevenueLost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      description: 'Lost monthly revenue',
      icon: DollarSign,
      isPrimary: false,
    },
    {
      title: 'Estimated LTV',
      value: `$${summary.customerLifetimeValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      description: 'ARPU / Monthly Churn',
      icon: Users,
      isPrimary: false,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3" id="kpis">
      {kpis.map((kpi, idx) => {
        const IconComponent = kpi.icon;

        if (kpi.isPrimary) {
          // Electric Indigo highlighted card
          return (
            <div 
              key={idx} 
              className="col-span-2 md:col-span-1 bg-indigo-600 border border-indigo-700 text-white rounded-[4px] p-3.5 shadow-sm flex flex-col justify-between transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-100">
                  {kpi.title}
                </span>
                <IconComponent className="w-4 h-4 text-indigo-150" />
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold tracking-tight block leading-none">
                  {kpi.value}
                </span>
                <span className="text-[10px] text-indigo-200 mt-1 block font-medium">
                  {kpi.description}
                </span>
              </div>
            </div>
          );
        }

        // Clean neutral card
        return (
          <div 
            key={idx} 
            className="bg-white border border-slate-200 rounded-[4px] p-3.5 shadow-sm flex flex-col justify-between transition-all duration-200 hover:border-slate-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                {kpi.title}
              </span>
              <IconComponent className="w-4 h-4 text-slate-400" />
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold tracking-tight block leading-none text-slate-900">
                {kpi.value}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">
                {kpi.description}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
