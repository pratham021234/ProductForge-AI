'use client';

import React from 'react';
import { ValidationVersionItem } from '@/hooks/useIdeaValidation';
import { Sparkles, CheckCircle2, Clock, ArrowDown, ChevronRight, User } from 'lucide-react';

interface ValidationVersionTimelineProps {
  versions: ValidationVersionItem[];
  currentVersionNumber?: number;
  onSelectVersion?: (version: ValidationVersionItem) => void;
  className?: string;
}

export const ValidationVersionTimeline: React.FC<ValidationVersionTimelineProps> = ({
  versions,
  currentVersionNumber,
  onSelectVersion,
  className = '',
}) => {
  // Sort chronological for timeline
  const sorted = [...versions].sort((a, b) => a.version_number - b.version_number);

  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md ${className}`}>
      <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Version Timeline Progression</h3>
            <p className="text-xs text-slate-500">Sequential roadmap of iterative validation assessments</p>
          </div>
        </div>
      </div>

      <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
        {sorted.map((v, idx) => {
          const isCurrent = v.version_number === currentVersionNumber;
          const isLatest = idx === sorted.length - 1;

          return (
            <div key={v.id} className="relative group">
              {/* Timeline Dot Indicator */}
              <div
                className={`absolute -left-[27px] top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white transition-all shadow-xs ${
                  isCurrent
                    ? 'border-indigo-600 ring-4 ring-indigo-50 text-indigo-600'
                    : 'border-slate-300 text-slate-400 group-hover:border-slate-400'
                }`}
              >
                {isCurrent ? (
                  <CheckCircle2 className="w-3.5 h-3.5 fill-indigo-600 text-white" />
                ) : (
                  <span className="text-[10px] font-bold">{v.version_number}</span>
                )}
              </div>

              {/* Version Card */}
              <div
                onClick={() => onSelectVersion && onSelectVersion(v)}
                className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 hover:shadow-sm ${
                  isCurrent
                    ? 'border-indigo-200 bg-indigo-50/40'
                    : 'border-slate-200/80 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900">Version {v.version_number}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                      {v.mode} mode
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        Active Master
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-500">{new Date(v.created_at).toLocaleString()}</span>
                    <div className="flex items-center gap-1 font-bold text-indigo-600 bg-white px-2 py-1 rounded-md border border-indigo-100 shadow-2xs">
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>{v.validation_score}/100</span>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                  {v.change_summary || v.executive_summary || 'Validation assessment evaluated.'}
                </p>

                <div className="mt-3 flex items-center gap-4 text-[11px] font-medium text-slate-500 pt-2 border-t border-slate-100">
                  <span>Market: <strong>{v.market_score}%</strong></span>
                  <span>Demand: <strong>{v.demand_score}%</strong></span>
                  <span>Risk: <strong className={v.risk_score > 40 ? 'text-rose-600' : 'text-emerald-600'}>{v.risk_score}%</strong></span>
                  <span className="ml-auto text-indigo-600 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Inspect snapshot <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
