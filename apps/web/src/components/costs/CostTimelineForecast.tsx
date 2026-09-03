'use client';

import React from 'react';
import { TimelinePhaseItem } from '@/features/costs/types';
import { Calendar, CheckCircle2, Clock, DollarSign, Layers } from 'lucide-react';

interface CostTimelineForecastProps {
  phases: TimelinePhaseItem[];
}

export const CostTimelineForecast: React.FC<CostTimelineForecastProps> = ({ phases }) => {
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Sprint Phase Forecasting & Milestones</h3>
          <p className="text-xs text-slate-500">
            Timeline schedule mapped directly to financial expenditures and core deliverables.
          </p>
        </div>
      </div>

      {/* Phase Cards Timeline Stack */}
      <div className="space-y-4">
        {phases.map((phase, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-300 transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 font-black text-sm shrink-0">
                0{idx + 1}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h4 className="text-sm font-bold text-slate-900">{phase.phase}</h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(
                      phase.status
                    )}`}
                  >
                    {phase.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Deliverable: {phase.milestone}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 sm:border-l sm:border-slate-100 sm:pl-6 shrink-0 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Duration</span>
                <span className="font-bold text-slate-800">{phase.duration}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Budget</span>
                <span className="font-black text-emerald-600 font-mono text-sm">
                  {formatMoney(phase.cost)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
