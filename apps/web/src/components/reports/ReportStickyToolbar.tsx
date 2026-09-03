'use client';

import React from 'react';
import {
  Download,
  Share2,
  Sparkles,
  GitCompare,
  History,
  Tv,
  Printer,
  Copy,
  ChevronLeft,
} from 'lucide-react';
import Link from 'next/link';

interface ReportStickyToolbarProps {
  projectId: string;
  reportId: string;
  reportName: string;
  currentVersion: number;
  isGenerating?: boolean;
  onRegenerate: () => void;
  onExport: () => void;
  onShare: () => void;
  onCompare: () => void;
  onTogglePresentation: () => void;
}

export const ReportStickyToolbar: React.FC<ReportStickyToolbarProps> = ({
  projectId,
  reportId,
  reportName,
  currentVersion,
  isGenerating = false,
  onRegenerate,
  onExport,
  onShare,
  onCompare,
  onTogglePresentation,
}) => {
  return (
    <div className="sticky top-4 z-40 flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 text-white border border-slate-800 shadow-2xl backdrop-blur-md mb-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/projects/${projectId}/reports`}
          className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          title="Back to Reports"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>

        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-black text-white line-clamp-1">{reportName}</h3>
            <span className="text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.2 rounded-md">
              v{currentVersion}.0
            </span>
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold block">Live Synchronized</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        {/* Presentation Mode */}
        <button
          onClick={onTogglePresentation}
          className="p-2 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors hidden sm:inline-flex items-center gap-1.5"
          title="Toggle Presentation Mode"
        >
          <Tv className="w-3.5 h-3.5" />
          <span className="font-bold text-[11px]">Present</span>
        </button>

        {/* Compare Versions */}
        <button
          onClick={onCompare}
          className="p-2 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors hidden md:inline-flex items-center gap-1.5"
          title="Compare Version Diff"
        >
          <GitCompare className="w-3.5 h-3.5" />
          <span className="font-bold text-[11px]">Compare</span>
        </button>

        {/* Regenerate Button */}
        <button
          onClick={onRegenerate}
          disabled={isGenerating}
          className="p-2 rounded-xl border border-indigo-500/30 bg-indigo-600/30 text-indigo-200 hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
          <span className="font-bold text-[11px]">{isGenerating ? 'Synthesizing...' : 'Regenerate'}</span>
        </button>

        {/* Share Button */}
        <button
          onClick={onShare}
          className="p-2 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-colors flex items-center gap-1.5"
        >
          <Share2 className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[11px]">Share</span>
        </button>

        {/* Export Button */}
        <button
          onClick={onExport}
          className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 transition-all flex items-center gap-1.5 shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="text-[11px]">Export</span>
        </button>
      </div>
    </div>
  );
};
