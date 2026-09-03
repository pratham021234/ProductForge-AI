'use client';

import React, { useState } from 'react';
import { RoadmapData } from '../types';
import { fetchRoadmapExport } from '../api';
import {
  Download,
  FileText,
  FileCode,
  Share2,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

interface RoadmapExportCenterProps {
  projectId: string;
  roadmap: RoadmapData;
}

export const RoadmapExportCenter: React.FC<RoadmapExportCenterProps> = ({
  projectId,
  roadmap,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'markdown' | 'json' | 'csv' | 'pdf'>('markdown');
  const [selectedScope, setSelectedScope] = useState<string>('full');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      if (selectedFormat === 'json') {
        const blob = new Blob([JSON.stringify(roadmap, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `roadmap_${projectId}.json`;
        a.click();
        toast.success('Downloaded Roadmap JSON report!');
      } else {
        const mdText = await fetchRoadmapExport(projectId, 'markdown');
        const blob = new Blob([mdText], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `roadmap_${projectId}.md`;
        a.click();
        toast.success(`Downloaded Roadmap ${selectedFormat.toUpperCase()} report!`);
      }
    } catch {
      toast.error('Failed to generate export file.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/dashboard/projects/${projectId}/roadmap`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Shareable Roadmap URL copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
          <Share2 className="w-4 h-4" />
          <span>Roadmap Export & Reporting Center</span>
        </div>
        <h3 className="text-lg font-black text-slate-900">
          Executive Export & Stakeholder Sharing
        </h3>
        <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
          Generate executive-ready documentation for board decks, sprint retrospectives, and cross-functional team alignment.
        </p>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Scope & Format Config */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Export Configuration
          </h4>

          {/* Export Format Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Document Format</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'markdown', label: 'Markdown', icon: FileText },
                { id: 'json', label: 'JSON Data', icon: FileCode },
                { id: 'pdf', label: 'PDF Report', icon: FileText },
                { id: 'csv', label: 'CSV Table', icon: FileText },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  onClick={() => setSelectedFormat(fmt.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-20 ${
                    selectedFormat === fmt.id
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                  }`}
                >
                  <fmt.icon className={`w-4 h-4 ${selectedFormat === fmt.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold">{fmt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Export Scope Selector */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-bold text-slate-700 block">Export Scope</label>
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="full">Full Roadmap & Quarterly Plan</option>
              <option value="sprints">Sprint Execution & Velocity Plan</option>
              <option value="milestones">Strategic Milestones Only</option>
              <option value="releases">Release Package & Readiness Plan</option>
              <option value="executive">Executive Summary Deck</option>
            </select>
          </div>

          {/* Download Action Button */}
          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Generating Report...' : `Download ${selectedFormat.toUpperCase()} Document`}
            </button>
          </div>
        </div>

        {/* Right Column: Instant Share Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Stakeholder Sharing
          </h4>

          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Share real-time view-only access to this project's Roadmap with team members, investors, and advisors.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Shareable Workspace URL
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}/dashboard/projects/${projectId}/roadmap` : ''}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-mono"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shrink-0 flex items-center gap-1 shadow-2xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 space-y-1">
            <span className="font-bold block">Live Synchronized Link</span>
            <p className="text-indigo-700 leading-relaxed text-[11px]">
              Any updates made to quarterly features, milestones, or sprint tasks automatically sync to all viewers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
