'use client';

import React, { useState } from 'react';
import { ScenarioItem } from '@/features/costs/types';
import {
  TrendingUp,
  CheckCircle2,
  Users,
  Calendar,
  DollarSign,
  Cloud,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface ScenarioComparisonEngineProps {
  scenarios: ScenarioItem[];
  selectedScenarioId?: string;
  onSelectScenario?: (id: string) => void;
}

export const ScenarioComparisonEngine: React.FC<ScenarioComparisonEngineProps> = ({
  scenarios,
  selectedScenarioId = 'startup',
  onSelectScenario,
}) => {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(selectedScenarioId);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleSelect = (id: string) => {
    setActiveScenarioId(id);
    if (onSelectScenario) onSelectScenario(id);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Multi-Scenario Capital Allocation Engine</h3>
          <p className="text-xs text-slate-500">
            Compare runway efficiency, squad sizing, and speed-to-market across 3 distinct funding stages.
          </p>
        </div>
      </div>

      {/* 3 Scenario Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {scenarios.map((scenario) => {
          const isSelected = scenario.id === activeScenarioId;
          const isRecommended = scenario.id === 'startup';

          return (
            <div
              key={scenario.id}
              onClick={() => handleSelect(scenario.id)}
              className={`rounded-2xl border p-6 shadow-xs cursor-pointer transition-all flex flex-col justify-between space-y-4 relative ${
                isSelected
                  ? 'border-emerald-600 bg-white ring-4 ring-emerald-500/15 shadow-md'
                  : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }`}
            >
              {isRecommended && (
                <span className="absolute -top-3 left-6 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-2xs">
                  Recommended Model
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-black text-slate-900">{scenario.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{scenario.description}</p>
                </div>

                {/* Primary Financial Metric */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Total Estimated Budget
                  </span>
                  <div className="text-2xl font-black text-emerald-600">
                    {formatMoney(scenario.budget)}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200/60">
                    <span>Monthly Burn:</span>
                    <span className="font-bold text-slate-900">{formatMoney(scenario.monthly_burn)}/mo</span>
                  </div>
                </div>

                {/* Key KPIs */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold block">Timeline</span>
                    <span className="font-extrabold text-slate-900">{scenario.timeline_months} Months</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold block">Team Size</span>
                    <span className="font-extrabold text-slate-900">{scenario.team_size} Member(s)</span>
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Key Attributes:
                  </span>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {scenario.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">Confidence Score:</span>
                <span className="font-black text-emerald-600">{scenario.confidence}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
