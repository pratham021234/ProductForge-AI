'use client';

import React, { useState } from 'react';
import { CostEstimationData } from '@/features/costs/types';
import { fetchCostExport } from '@/features/costs/api';
import {
  Download,
  FileText,
  FileCode,
  Share2,
  Copy,
  Check,
  DollarSign,
} from 'lucide-react';
import { toast } from 'sonner';

interface CostExportCenterProps {
  projectId: string;
  costData: CostEstimationData;
}

export const CostExportCenter: React.FC<CostExportCenterProps> = ({
  projectId,
  costData,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'markdown' | 'json'>('markdown');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      if (selectedFormat === 'json') {
        const blob = new Blob([JSON.stringify(costData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cost_estimation_${projectId}.json`;
        a.click();
        toast.success('Downloaded Financial Projection JSON report!');
      } else {
        const mdText = await fetchCostExport(projectId, 'markdown');
        const blob = new Blob([mdText], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cost_estimation_report_${projectId}.md`;
        a.click();
        toast.success('Downloaded Financial Projection Markdown report!');
      }
    } catch {
      toast.error('Failed to generate export file.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/dashboard/projects/${projectId}/costs`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Shareable Cost Estimation URL copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-wider">
          <Share2 className="w-4 h-4" />
          <span>Financial Export & Investor Memo Hub</span>
        </div>
        <h3 className="text-lg font-black text-slate-900">
          Export Financial Projections & Budget Models
        </h3>
        <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
          Produce investor-ready financial memos, board deck slides, and engineering runway budgets.
        </p>
      </div>

      {/* 2-Column Export Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Format Config */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Export Format Selection
          </h4>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'markdown', label: 'Markdown Memo (.md)', desc: 'Executive budget report', icon: FileText },
              { id: 'json', label: 'JSON Dataset (.json)', desc: 'Complete financial metrics', icon: FileCode },
            ].map((fmt) => (
              <button
                key={fmt.id}
                onClick={() => setSelectedFormat(fmt.id as any)}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                  selectedFormat === fmt.id
                    ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <fmt.icon className={`w-4 h-4 ${selectedFormat === fmt.id ? 'text-emerald-600' : 'text-slate-400'}`} />
                <div>
                  <span className="text-xs font-bold block">{fmt.label}</span>
                  <span className="text-[10px] text-slate-500 block leading-tight">{fmt.desc}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Generating Report...' : `Download ${selectedFormat.toUpperCase()} Document`}
            </button>
          </div>
        </div>

        {/* Right Column: Stakeholder Sharing */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Investor & Board Sharing
          </h4>

          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Share real-time financial models with co-founders, angel investors, and venture capital partners.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Direct Financial Memo URL
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}/dashboard/projects/${projectId}/costs` : ''}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-mono"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shrink-0 flex items-center gap-1 shadow-2xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-950 space-y-1">
            <span className="font-bold block">Live Synchronized Link</span>
            <p className="text-emerald-800 leading-relaxed text-[11px]">
              Any revisions to timeline phases, team roles, or cloud hosting automatically reflect for all viewers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
