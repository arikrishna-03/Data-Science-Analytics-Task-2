import React, { useMemo } from 'react';
import { Sparkles, ArrowRight, Bookmark } from 'lucide-react';
import { DashboardData } from '../types';
import { generateRecommendations } from '../utils/insightEngine';

interface RecommendationsPanelProps {
  data: DashboardData;
}

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ data }) => {
  const recommendations = useMemo(() => {
    return generateRecommendations(data);
  }, [data]);

  return (
    <div className="bg-white border border-slate-200 rounded-[4px] p-5 shadow-sm space-y-4" id="insights">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Founder's Retention Playbook
          </h3>
          <p className="text-xs text-slate-550 mt-0.5">
            Data-derived, prioritized strategies built specifically for executive and operational alignment.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-indigo-650 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-[3px] font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{recommendations.length} Action Items</span>
        </div>
      </div>

      {/* Grid of playbooks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec) => {
          const isHigh = rec.impact === 'High';
          
          return (
            <div 
              key={rec.id}
              className={`border rounded-[4px] p-4 flex flex-col justify-between transition-all duration-200 hover:border-slate-350 bg-white ${
                isHigh ? 'border-l-[3px] border-l-indigo-600 border-slate-200 shadow-sm' : 'border-slate-200 shadow-sm'
              }`}
            >
              <div>
                {/* Impact Badge */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className={`px-2 py-0.5 rounded-[2px] text-[9px] font-bold uppercase tracking-wider ${
                    isHigh 
                      ? 'bg-indigo-50 border border-indigo-100 text-indigo-600'
                      : rec.impact === 'Medium'
                      ? 'bg-slate-100 border border-slate-200 text-slate-600'
                      : 'bg-slate-50 border border-slate-100 text-slate-400'
                  }`}>
                    {rec.impact} Impact Priority
                  </span>
                  <Bookmark className={`w-3.5 h-3.5 ${isHigh ? 'text-indigo-600' : 'text-slate-300'}`} />
                </div>

                {/* Content */}
                <h4 className="font-bold text-slate-800 text-sm leading-tight mb-2">
                  {rec.title}
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed mb-4">
                  {rec.text}
                </p>
              </div>

              {/* Action Button */}
              <button 
                onClick={() => alert(`Operational Plan Initialized: "${rec.title}"\nTo execute this: follow the strategy outlined in the description.`)}
                className={`w-fit py-1.5 px-3 rounded-[3px] text-[10px] font-bold flex items-center gap-1 transition-all select-none cursor-pointer border ${
                  isHigh 
                    ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700' 
                    : 'bg-slate-50 text-slate-650 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <span>{rec.actionLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
