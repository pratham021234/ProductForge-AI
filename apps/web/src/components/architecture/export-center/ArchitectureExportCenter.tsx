'use client';

import React, { useState } from 'react';
import { ArchitectureData } from '@/features/architecture/types';
import { fetchArchitectureExport } from '@/features/architecture/api';
import {
  Download,
  FileText,
  FileCode,
  Share2,
  Copy,
  Check,
  Cpu,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

interface ArchitectureExportCenterProps {
  projectId: string;
  architecture: ArchitectureData;
}

export const ArchitectureExportCenter: React.FC<ArchitectureExportCenterProps> = ({
  projectId,
  architecture,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'markdown' | 'json' | 'openapi' | 'mermaid'>('markdown');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      if (selectedFormat === 'json') {
        const blob = new Blob([JSON.stringify(architecture, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `architecture_${projectId}.json`;
        a.click();
        toast.success('Downloaded Architecture JSON blueprint!');
      } else if (selectedFormat === 'openapi') {
        const openapiObj = await fetchArchitectureExport(projectId, 'openapi');
        const blob = new Blob([JSON.stringify(openapiObj, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `openapi_${projectId}.json`;
        a.click();
        toast.success('Downloaded OpenAPI 3.0 specification!');
      } else if (selectedFormat === 'mermaid') {
        const blob = new Blob([architecture.er_diagram + '\n\n' + architecture.system_architecture], {
          type: 'text/plain',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `architecture_diagrams_${projectId}.mmd`;
        a.click();
        toast.success('Downloaded Mermaid diagram definitions (.mmd)!');
      } else {
        const mdText = await fetchArchitectureExport(projectId, 'markdown');
        const blob = new Blob([mdText], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `architecture_blueprint_${projectId}.md`;
        a.click();
        toast.success('Downloaded Architecture Markdown Blueprint!');
      }
    } catch {
      toast.error('Failed to generate export file.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/dashboard/projects/${projectId}/architecture`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Shareable Architecture URL copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
          <Share2 className="w-4 h-4" />
          <span>Architecture Export & Engineering Documentation Hub</span>
        </div>
        <h3 className="text-lg font-black text-slate-900">
          Export System Blueprints & API Contracts
        </h3>
        <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
          Produce developer-ready specifications for engineering handoffs, OpenAPI clients, and Mermaid diagram repositories.
        </p>
      </div>

      {/* 2-Column Export Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Format Config */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Export Format Selection
          </h4>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'markdown', label: 'Markdown Blueprint', desc: 'Full architectural documentation (.md)', icon: FileText },
              { id: 'openapi', label: 'OpenAPI 3.0 (JSON)', desc: 'REST API contract schemas', icon: FileCode },
              { id: 'json', label: 'Full JSON Specification', desc: 'Complete architecture data graph', icon: FileCode },
              { id: 'mermaid', label: 'Mermaid Diagrams (.mmd)', desc: 'ER & System topology source', icon: Layers },
            ].map((fmt) => (
              <button
                key={fmt.id}
                onClick={() => setSelectedFormat(fmt.id as any)}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                  selectedFormat === fmt.id
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <fmt.icon className={`w-4 h-4 ${selectedFormat === fmt.id ? 'text-indigo-600' : 'text-slate-400'}`} />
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
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Generating Blueprint...' : `Download ${selectedFormat.toUpperCase()} Document`}
            </button>
          </div>
        </div>

        {/* Right Column: Live Share Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Engineering Team Sharing
          </h4>

          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Share persistent view access to this project's complete system architecture with frontend developers, backend engineers, and DevOps leads.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Direct Architecture URL
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}/dashboard/projects/${projectId}/architecture` : ''}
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
            <span className="font-bold block">Developer Hand-off Ready</span>
            <p className="text-indigo-700 leading-relaxed text-[11px]">
              Exported schemas and OpenAPI specifications can be directly imported into Postman, Insomnia, or code generators (e.g. openapi-typescript).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
