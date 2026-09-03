'use client';

import React from 'react';
import { ValidationVersionItem } from '@/hooks/useIdeaValidation';
import { History, RotateCcw, GitCompare, Sparkles, Clock, CheckCircle2 } from 'lucide-react';

interface ValidationHistoryTableProps {
  versions: ValidationVersionItem[];
  currentVersionNumber?: number;
  onRestore?: (version: ValidationVersionItem) => void;
  onCompare?: (version: ValidationVersionItem) => void;
  onSelectVersion?: (version: ValidationVersionItem) => void;
  isRestoring?: boolean;
}

export const ValidationHistoryTable: React.FC<ValidationHistoryTableProps> = ({
  versions,
  currentVersionNumber,
  onRestore,
  onCompare,
  onSelectVersion,
  isRestoring = false,
}) => {
  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 65) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const getModeBadge = (mode: string) => {
    if (mode === 'deep') return 'bg-purple-50 text-purple-700 border-purple-200';
    if (mode === 'quick') return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md">
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Validation Version History</h3>
            <p className="text-xs text-slate-500">Immutable snapshot records for audit trail & comparison</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-100">
            <tr>
              <th className="px-5 py-3.5">Version</th>
              <th className="px-5 py-3.5">Validation Score</th>
              <th className="px-5 py-3.5">Opportunity</th>
              <th className="px-5 py-3.5">Failure Risk</th>
              <th className="px-5 py-3.5">Mode</th>
              <th className="px-5 py-3.5">Date Created</th>
              <th className="px-5 py-3.5">Change Summary</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {versions.map((v) => {
              const isCurrent = v.version_number === currentVersionNumber;
              return (
                <tr
                  key={v.id}
                  className={`transition-colors hover:bg-slate-50/80 ${isCurrent ? 'bg-indigo-50/30' : ''}`}
                >
                  {/* Version Number */}
                  <td className="px-5 py-4 font-bold text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>Version {v.version_number}</span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Validation Score */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getScoreBadge(
                        v.validation_score
                      )}`}
                    >
                      {v.validation_score} / 100
                    </span>
                  </td>

                  {/* Opportunity Score */}
                  <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                    {v.market_score}%
                  </td>

                  {/* Risk Score */}
                  <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                    <span
                      className={
                        v.risk_score > 50
                          ? 'text-rose-600'
                          : v.risk_score > 30
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }
                    >
                      {v.risk_score}%
                    </span>
                  </td>

                  {/* Mode */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider border ${getModeBadge(
                        v.mode
                      )}`}
                    >
                      {v.mode}
                    </span>
                  </td>

                  {/* Timestamp */}
                  <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(v.created_at).toLocaleDateString()}</span>
                    </div>
                  </td>

                  {/* Change Summary */}
                  <td className="px-5 py-4 max-w-xs truncate text-slate-600" title={v.change_summary || ''}>
                    {v.change_summary || 'Validation assessment completed'}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {onCompare && (
                        <button
                          onClick={() => onCompare(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-2xs font-semibold"
                          title="Compare with another version"
                        >
                          <GitCompare className="w-3.5 h-3.5" />
                          Compare
                        </button>
                      )}
                      {!isCurrent && onRestore && (
                        <button
                          onClick={() => onRestore(v)}
                          disabled={isRestoring}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors font-semibold disabled:opacity-50"
                          title="Restore this version as active"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restore
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
