'use client';

import React, { useState } from 'react';
import {
  ValidationComparisonResponse,
  ValidationVersionItem,
} from '@/hooks/useIdeaValidation';
import {
  GitCompare,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';

interface ValidationComparisonPanelProps {
  comparison?: ValidationComparisonResponse;
  allVersions: ValidationVersionItem[];
  sourceId?: string;
  targetId?: string;
  onSelectSource?: (id: string) => void;
  onSelectTarget?: (id: string) => void;
  isLoading?: boolean;
}

export const ValidationComparisonPanel: React.FC<ValidationComparisonPanelProps> = ({
  comparison,
  allVersions,
  sourceId,
  targetId,
  onSelectSource,
  onSelectTarget,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs animate-pulse">
        <div className="h-6 w-52 bg-slate-200 rounded-md mb-4" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-64 bg-slate-100 rounded-xl" />
          <div className="h-64 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!comparison) return null;

  const { source_version, target_version, score_deltas, new_insights, removed_insights, improved_metrics, regressed_metrics, summary } = comparison;

  const renderDeltaBadge = (delta: number) => {
    if (delta > 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
          <TrendingUp className="w-3 h-3 text-emerald-600" />
          +{delta}%
        </span>
      );
    }
    if (delta < 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">
          <TrendingDown className="w-3 h-3 text-rose-600" />
          {delta}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
        <Minus className="w-3 h-3 text-slate-400" />
        0%
      </span>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md">
      {/* Header & Version Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Validation Version Comparison</h3>
            <p className="text-xs text-slate-500">Side-by-side metric diff and insight evolution</p>
          </div>
        </div>

        {/* Comparison Dropdowns */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium">Base:</span>
            <select
              value={sourceId || source_version.id}
              onChange={(e) => onSelectSource && onSelectSource(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {allVersions.map((v) => (
                <option key={v.id} value={v.id}>
                  Version {v.version_number} ({v.validation_score} pts)
                </option>
              ))}
            </select>
          </div>

          <ArrowRight className="w-4 h-4 text-slate-400" />

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium">Target:</span>
            <select
              value={targetId || target_version.id}
              onChange={(e) => onSelectTarget && onSelectTarget(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {allVersions.map((v) => (
                <option key={v.id} value={v.id}>
                  Version {v.version_number} ({v.validation_score} pts)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="my-5 rounded-xl bg-indigo-50/60 p-4 border border-indigo-100 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs font-medium text-indigo-950 leading-relaxed">{summary}</p>
      </div>

      {/* Side-by-Side Metric Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Source Version Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Baseline</span>
              <h4 className="text-sm font-bold text-slate-900">Version {source_version.version_number}</h4>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-slate-800">{source_version.validation_score}</span>
              <span className="text-xs text-slate-400">/100</span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Market Opportunity:</span>
              <span className="font-semibold text-slate-800">{source_version.market_score}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Problem Severity:</span>
              <span className="font-semibold text-slate-800">{source_version.pain_score}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Customer Demand:</span>
              <span className="font-semibold text-slate-800">{source_version.demand_score}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Failure Risk:</span>
              <span className="font-semibold text-slate-800">{source_version.risk_score}%</span>
            </div>
          </div>
        </div>

        {/* Target Version Card */}
        <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
            <div>
              <span className="text-[11px] font-bold text-indigo-500 uppercase tracking-wider">Comparison Target</span>
              <h4 className="text-sm font-bold text-slate-900">Version {target_version.version_number}</h4>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-2xl font-black text-indigo-600">{target_version.validation_score}</span>
                <span className="text-xs text-slate-400">/100</span>
              </div>
              {renderDeltaBadge(score_deltas.validation_score || 0)}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Market Opportunity:</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{target_version.market_score}%</span>
                {renderDeltaBadge(score_deltas.market_score || 0)}
              </div>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Problem Severity:</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{target_version.pain_score}%</span>
                {renderDeltaBadge(score_deltas.pain_score || 0)}
              </div>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Customer Demand:</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{target_version.demand_score}%</span>
                {renderDeltaBadge(score_deltas.demand_score || 0)}
              </div>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Failure Risk:</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{target_version.risk_score}%</span>
                {renderDeltaBadge(score_deltas.risk_score || 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insight Evolutions: Added & Mitigated */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* New Insights */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>New Strengths / Opportunity Signals ({new_insights.length})</span>
          </div>
          {new_insights.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-emerald-950">
              {new_insights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic">No new strengths discovered compared to base.</p>
          )}
        </div>

        {/* Resolved / Removed Risks */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Mitigated / Resolved Risks ({removed_insights.length})</span>
          </div>
          {removed_insights.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-indigo-950">
              {removed_insights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-indigo-500 font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic">No historical risks marked as mitigated.</p>
          )}
        </div>
      </div>
    </div>
  );
};
