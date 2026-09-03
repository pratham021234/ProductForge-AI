'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileText,
  Copy,
  Check,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';

interface ValidationInsightPanelProps {
  executiveSummary?: string;
  strengths?: string[];
  risks?: string[];
  suggestions?: string[];
  className?: string;
}

export const ValidationInsightPanel: React.FC<ValidationInsightPanelProps> = ({
  executiveSummary,
  strengths = [],
  risks = [],
  suggestions = [],
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'strengths' | 'risks' | 'suggestions'>('all');
  const [isCopied, setIsCopied] = useState(false);

  const copySummary = () => {
    if (!executiveSummary) return;
    navigator.clipboard.writeText(executiveSummary);
    setIsCopied(true);
    toast.success('Executive summary copied to clipboard');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">AI Strategic Insights & Recommendations</h3>
            <p className="text-xs text-slate-500">Autonomous synthesis of market signals, friction points, and risk moats</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/80 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Insights
          </button>
          <button
            onClick={() => setActiveTab('strengths')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'strengths' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Strengths ({strengths.length})
          </button>
          <button
            onClick={() => setActiveTab('risks')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'risks' ? 'bg-white text-rose-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Risks ({risks.length})
          </button>
          <button
            onClick={() => setActiveTab('suggestions')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'suggestions' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Suggestions ({suggestions.length})
          </button>
        </div>
      </div>

      {/* Executive Summary Block */}
      {executiveSummary && (
        <div className="my-5 rounded-2xl bg-gradient-to-br from-indigo-50/50 via-purple-50/30 to-white p-5 border border-indigo-100/80 shadow-2xs">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-indigo-100/50">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                Executive Synthesis
              </span>
            </div>
            <button
              onClick={copySummary}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed font-normal">{executiveSummary}</p>
        </div>
      )}

      {/* Categorized Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
        {/* Strengths */}
        {(activeTab === 'all' || activeTab === 'strengths') && (
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider pb-2 border-b border-emerald-200/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Core Strengths & Moats</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700">
              {strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-emerald-100 shadow-2xs">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{str}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Risks */}
        {(activeTab === 'all' || activeTab === 'risks') && (
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-800 uppercase tracking-wider pb-2 border-b border-rose-200/60">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Identified Risks & Friction</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700">
              {risks.map((rsk, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 text-[10px] font-bold text-rose-700">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{rsk}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Suggestions */}
        {(activeTab === 'all' || activeTab === 'suggestions') && (
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-800 uppercase tracking-wider pb-2 border-b border-indigo-200/60">
              <Lightbulb className="w-4 h-4 text-indigo-600" />
              <span>Actionable Strategic Steps</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700">
              {suggestions.map((sug, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-indigo-100 shadow-2xs">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
