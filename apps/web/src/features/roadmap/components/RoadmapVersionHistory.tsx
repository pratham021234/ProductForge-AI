'use client';

import React, { useState } from 'react';
import {
  History,
  GitBranch,
  RotateCcw,
  Copy,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  GitCompare,
} from 'lucide-react';
import { toast } from 'sonner';

interface RoadmapVersion {
  version_id: string;
  version_number: number;
  created_at: string;
  summary: string;
  features_count: number;
  is_active: boolean;
}

export const RoadmapVersionHistory: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [versions, setVersions] = useState<RoadmapVersion[]>([
    {
      version_id: 'v3-latest',
      version_number: 3,
      created_at: 'Today at 09:30 AM',
      summary: 'Optimized sprint allocations and added Qdrant vector DB dependency.',
      features_count: 9,
      is_active: true,
    },
    {
      version_id: 'v2-snapshot',
      version_number: 2,
      created_at: 'Yesterday at 04:15 PM',
      summary: 'Extended timeline to 4 quarters and sequenced 12 sprint milestones.',
      features_count: 8,
      is_active: false,
    },
    {
      version_id: 'v1-baseline',
      version_number: 1,
      created_at: 'Aug 20 at 10:00 AM',
      summary: 'Initial MVP roadmap synthesized from MoSCoW prioritization.',
      features_count: 6,
      is_active: false,
    },
  ]);

  const handleRestore = (vId: string, vNum: number) => {
    setVersions((prev) =>
      prev.map((v) => ({ ...v, is_active: v.version_id === vId }))
    );
    toast.success(`Restored Roadmap Version v${vNum}.0 snapshot!`);
  };

  const handleClone = (vNum: number) => {
    const newVersion: RoadmapVersion = {
      version_id: `v${versions.length + 1}-draft`,
      version_number: versions.length + 1,
      created_at: 'Just now',
      summary: `Cloned working draft from v${vNum}.0`,
      features_count: 9,
      is_active: true,
    };
    setVersions([newVersion, ...versions.map((v) => ({ ...v, is_active: false }))]);
    toast.success(`Created cloned draft v${newVersion.version_number}.0!`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Roadmap Snapshot & Version History
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Immutable snapshots created after every major AI re-prioritization, sprint rebalance, or manual milestone edit.
          </p>
        </div>
      </div>

      {/* Versions List */}
      <div className="space-y-4">
        {versions.map((v) => (
          <div
            key={v.version_id}
            className={`rounded-2xl border p-5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              v.is_active
                ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800 shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black bg-indigo-600 text-white px-2.5 py-0.5 rounded-lg">
                  v{v.version_number}.0
                </span>
                {v.is_active && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Plan
                  </span>
                )}
                <span className="text-xs text-slate-400 font-medium">{v.created_at}</span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                {v.summary}
              </p>

              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <span>{v.features_count} Features Planned</span>
                <span>4 Quarters Scoped</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 shrink-0">
              <button
                onClick={() => handleClone(v.version_number)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Copy className="w-3.5 h-3.5" /> Clone
              </button>

              {!v.is_active && (
                <button
                  onClick={() => handleRestore(v.version_id, v.version_number)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors flex items-center gap-1.5 shadow-xs"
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
};
