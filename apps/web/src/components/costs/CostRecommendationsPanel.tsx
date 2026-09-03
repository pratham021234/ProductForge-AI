'use client';

import React from 'react';
import { CostRecommendationItem } from '@/features/costs/types';
import { Sparkles, ArrowRight, Zap, CheckCircle2, TrendingDown } from 'lucide-react';

interface CostRecommendationsPanelProps {
  recommendations: CostRecommendationItem[];
}

export const CostRecommendationsPanel: React.FC<CostRecommendationsPanelProps> = ({
  recommendations,
}) => {
  const getPriorityBadge = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/80 p-5 shadow-xs space-y-1">
        <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>AI Capital Optimization Advice</span>
        </div>
        <h3 className="text-base font-black text-slate-900">
          Actionable Cost Reductions & Runway Extension Strategies
        </h3>
        <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
          AI recommendations calculated from project scope, technical stack architecture, and industry benchmark averages.
        </p>
      </div>

      {/* Recommendations Cards List */}
      <div className="space-y-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getPriorityBadge(
                    rec.priority
                  )}`}
                >
                  {rec.priority} Priority
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  <TrendingDown className="w-3.5 h-3.5" />
                  {rec.savings}
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-900">{rec.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{rec.description}</p>
            </div>

            <div className="sm:border-l sm:border-slate-100 sm:pl-6 shrink-0">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> Recommended
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
