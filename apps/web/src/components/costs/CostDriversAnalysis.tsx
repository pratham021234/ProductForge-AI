'use client';

import React from 'react';
import { CostDriverItem } from '@/features/costs/types';
import { AlertCircle, Flame, TrendingUp, ShieldAlert, Cpu } from 'lucide-react';

interface CostDriversAnalysisProps {
  drivers: CostDriverItem[];
}

export const CostDriversAnalysis: React.FC<CostDriversAnalysisProps> = ({ drivers }) => {
  const getImpactBadge = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getBarColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'high':
        return 'bg-rose-500';
      case 'medium':
        return 'bg-amber-500';
      default:
        return 'bg-emerald-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1">
        <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider">
          <Flame className="w-4 h-4" />
          <span>Primary Cost Drivers & Expense Inflators</span>
        </div>
        <h3 className="text-base font-black text-slate-900">
          Root Architectural Causes of Development & OPEX Spend
        </h3>
        <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
          Identifies the specific technical components responsible for the largest share of the venture's financial budget.
        </p>
      </div>

      {/* Driver Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {drivers.map((driver, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getImpactBadge(
                    driver.impact
                  )}`}
                >
                  {driver.impact} Impact
                </span>
                <span className="text-lg font-black text-slate-900">{driver.percentage}%</span>
              </div>

              <h4 className="text-sm font-bold text-slate-900">{driver.name}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{driver.description}</p>
            </div>

            <div className="space-y-1 pt-2">
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full ${getBarColor(driver.impact)}`}
                  style={{ width: `${driver.percentage}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
