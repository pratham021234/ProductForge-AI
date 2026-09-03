'use client';

import React, { useState } from 'react';
import {
  GitCompare,
  X,
  Layers,
  ArrowRight,
  CheckCircle2,
  PlusCircle,
  MinusCircle,
  AlertCircle,
} from 'lucide-react';
import { ReportVersion } from '@/features/reports/types';

interface VersionComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  versions: ReportVersion[];
}

export const VersionComparisonModal: React.FC<VersionComparisonModalProps> = ({
  isOpen,
  onClose,
  versions,
}) => {
  const [v1Id, setV1Id] = useState<string>(versions[1]?.id || versions[0]?.id || '');
  const [v2Id, setV2Id] = useState<string>(versions[0]?.id || '');

  if (!isOpen) return null;

  const version1 = versions.find((v) => v.id === v1Id) || versions[1] || versions[0];
  const version2 = versions.find((v) => v.id === v2Id) || versions[0];

  const diffItems = [
    {
      section: 'Idea Validation Engine',
      status: 'modified',
      summary: 'Viability score updated from 82% to 88% after market gap synthesis.',
      added: '+5 Market niche data points identified',
      removed: '-1 Obsolete competitor assumption',
    },
    {
      section: 'Competitor Intelligence',
      status: 'added',
      summary: 'Added 4 tier-1 competitor matrices and pricing radar.',
      added: '+Linear, Notion, Jira pricing comparison quadrant',
      removed: null,
    },
    {
      section: 'Technical Architecture',
      status: 'modified',
      summary: 'Upgraded PostgreSQL schema with pgvector and Redis cache cluster.',
      added: '+Qdrant Vector DB container topology',
      removed: '-In-memory mock embedding store',
    },
    {
      section: 'Financial Cost Estimation',
      status: 'modified',
      summary: 'Refined MVP budget from $14,000 to $12,500 with managed cloud services.',
      added: '+$450/mo Redis caching token savings item',
      removed: '-Unmanaged EC2 cluster allocation',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <GitCompare className="w-4 h-4" />
            <span>Report Version Comparison Engine</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Version Pickers Strip */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Base Snapshot (V1)
            </span>
            <select
              value={v1Id}
              onChange={(e) => setV1Id(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version_number}.0 ({v.version_label || 'Snapshot'}) — {new Date(v.created_at).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Comparison Target (V2)
            </span>
            <select
              value={v2Id}
              onChange={(e) => setV2Id(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version_number}.0 ({v.version_label || 'Snapshot'}) — {new Date(v.created_at).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Diff Sections List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          {diffItems.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <h5 className="font-black text-slate-900 text-sm">{item.section}</h5>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    item.status === 'added'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="text-slate-600 leading-relaxed">{item.summary}</p>

              <div className="space-y-1 font-mono text-[11px] pt-1">
                {item.added && (
                  <div className="p-2 rounded bg-emerald-50 text-emerald-800 flex items-center gap-2">
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{item.added}</span>
                  </div>
                )}
                {item.removed && (
                  <div className="p-2 rounded bg-rose-50 text-rose-800 flex items-center gap-2">
                    <MinusCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>{item.removed}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 shadow-xs"
          >
            Close Diff Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
