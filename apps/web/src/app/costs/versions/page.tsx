'use client';

import React from 'react';
import Link from 'next/link';
import { useCostData } from '@/features/costs/api';
import { ArrowLeft, Loader2, History, RotateCcw, Copy, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function StandaloneCostVersionsPage() {
  const projectId = 'default-project-id';
  const { data: costData, isLoading } = useCostData(projectId);

  if (isLoading || !costData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  const versions = (costData as any)?.versions || [];

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/costs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Cost Center
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Financial Snapshot Version History</h1>
        <p className="text-xs text-slate-500">Compare, restore, and clone financial projections across project revisions.</p>
      </div>

      <div className="space-y-4">
        {versions.map((v: any) => (
          <div
            key={v.version_id}
            className={`rounded-2xl border p-5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              v.is_active
                ? 'bg-emerald-50/40 border-emerald-200 shadow-xs'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black bg-emerald-600 text-white px-2.5 py-0.5 rounded-lg">
                  v{v.version_number}.0
                </span>
                {v.is_active && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Plan
                  </span>
                )}
                <span className="text-xs text-slate-400 font-medium">{v.created_at}</span>
              </div>
              <p className="text-xs text-slate-700 font-medium">{v.summary}</p>
              <div className="text-xs font-black text-slate-900">
                Budget: ${v.estimated_budget?.toLocaleString()}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toast.success(`Cloned cost draft v${v.version_number}.0!`)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs"
              >
                <Copy className="w-3.5 h-3.5" /> Clone
              </button>
              {!v.is_active && (
                <button
                  onClick={() => toast.success(`Restored cost snapshot v${v.version_number}.0!`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 flex items-center gap-1.5 shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
