'use client';

import React, { useState } from 'react';
import { ArchitectureVersion } from '@/features/architecture/types';
import { Layers, ArrowRight, CheckCircle2, TrendingUp, DollarSign, ShieldCheck } from 'lucide-react';

interface ArchitectureComparisonProps {
  versions: ArchitectureVersion[];
}

export const ArchitectureComparison: React.FC<ArchitectureComparisonProps> = ({ versions }) => {
  const [selectedVer, setSelectedVer] = useState<string>(versions[0]?.version || 'v1.0');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Architecture Version Evolution & Diff</h3>
          <p className="text-xs text-slate-500">
            Compare architectural complexity, infrastructure costs, and scalability milestones over time.
          </p>
        </div>
      </div>

      {/* Version Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {versions.map((ver) => {
          const isCurrent = ver.status === 'Current';

          return (
            <div
              key={ver.version}
              className={`rounded-2xl border p-5 shadow-xs transition-all space-y-4 flex flex-col justify-between ${
                isCurrent
                  ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-white'
                  : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg">
                    {ver.version}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {ver.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-slate-900">{ver.name}</h4>
                  <span className="text-xs text-slate-400 font-medium">Target Date: {ver.date}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-100/80 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Cost Delta:</span>
                    <span className="font-black text-slate-800">{ver.cost_diff}</span>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Architecture Scope
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">{ver.highlights}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{isCurrent ? 'Deployed' : 'Planned'}</span>
                <span className="text-indigo-600 font-bold flex items-center gap-1">
                  Specification Ready <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
