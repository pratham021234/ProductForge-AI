'use client';

import React, { useState } from 'react';
import {
  X,
  Download,
  FileText,
  FileJson,
  FileSpreadsheet,
  Check,
  Sparkles,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

interface ExportResearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  researchData?: any;
  projectName?: string;
}

export const ExportResearchModal: React.FC<ExportResearchModalProps> = ({
  isOpen,
  onClose,
  researchData,
  projectName = 'Product',
}) => {
  const [exportTarget, setExportTarget] = useState<'all' | 'personas' | 'journey' | 'icp' | 'jtbd'>('all');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'markdown' | 'json' | 'csv'>('pdf');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeAIInsights, setIncludeAIInsights] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    setIsExporting(true);

    setTimeout(() => {
      try {
        if (exportFormat === 'json') {
          const payload = {
            project: projectName,
            exportTarget,
            exportedAt: new Date().toISOString(),
            includeCharts,
            includeAIInsights,
            data: researchData || {},
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${projectName.toLowerCase()}-customer-research-${exportTarget}.json`;
          a.click();
        } else if (exportFormat === 'markdown') {
          const mdContent = `# Customer Research Dossier: ${projectName}
Generated: ${new Date().toLocaleDateString()}
Target Scope: ${exportTarget.toUpperCase()}

## Executive Summary
${researchData?.summary || 'Comprehensive customer research synthesis including personas, journey mapping, and jobs-to-be-done.'}

## Target Segments
- ${researchData?.target_customer || 'SaaS Product Teams'}

## Personas (${researchData?.personas?.length || 0})
${(researchData?.personas || [])
  .map(
    (p: any) => `### ${p.name} (${p.role || 'Stakeholder'})
- **Type**: ${p.persona_type || 'User'}
- **Age**: ${p.age_range || 'N/A'}
- **Summary**: ${p.summary || ''}
- **Goals**: ${(p.goals || []).join(', ')}
- **Pain Points**: ${(p.pain_points || []).join(', ')}
`
  )
  .join('\n')}
`;
          const blob = new Blob([mdContent], { type: 'text/markdown' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${projectName.toLowerCase()}-customer-research.md`;
          a.click();
        } else if (exportFormat === 'csv') {
          const personas = researchData?.personas || [];
          const headers = ['Name', 'Role', 'Type', 'Age', 'Goals', 'Pain Points'];
          const rows = personas.map((p: any) => [
            `"${p.name || ''}"`,
            `"${p.role || ''}"`,
            `"${p.persona_type || ''}"`,
            `"${p.age_range || ''}"`,
            `"${(p.goals || []).join('; ')}"`,
            `"${(p.pain_points || []).join('; ')}"`,
          ]);
          const csv = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${projectName.toLowerCase()}-personas.csv`;
          a.click();
        } else {
          // PDF: Trigger print dialog
          window.print();
        }

        toast.success(`Exported ${exportTarget.toUpperCase()} dossier as ${exportFormat.toUpperCase()}!`);
        setIsExporting(false);
        onClose();
      } catch (err) {
        toast.error('Failed to generate export file.');
        setIsExporting(false);
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 z-10 space-y-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Export Customer Research Dossier</h3>
              <p className="text-xs text-slate-500">Configure target modules, formats, and intelligence settings</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Select Export Scope */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            1. Select Research Scope
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setExportTarget('all')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                exportTarget === 'all'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Complete Dossier
            </button>
            <button
              type="button"
              onClick={() => setExportTarget('personas')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                exportTarget === 'personas'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Personas Only
            </button>
            <button
              type="button"
              onClick={() => setExportTarget('journey')}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                exportTarget === 'journey'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Customer Journey
            </button>
          </div>
        </div>

        {/* Step 2: Select Format */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            2. Choose File Format
          </label>
          <div className="grid grid-cols-4 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setExportFormat('pdf')}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                exportFormat === 'pdf'
                  ? 'border-rose-500 bg-rose-50/50 text-rose-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-5 h-5 text-rose-500" />
              <span>PDF Report</span>
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('markdown')}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                exportFormat === 'markdown'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-5 h-5 text-indigo-600" />
              <span>Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('json')}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                exportFormat === 'json'
                  ? 'border-emerald-600 bg-emerald-50/50 text-emerald-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileJson className="w-5 h-5 text-emerald-600" />
              <span>JSON Data</span>
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('csv')}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                exportFormat === 'csv'
                  ? 'border-cyan-600 bg-cyan-50/50 text-cyan-700 font-bold'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="w-5 h-5 text-cyan-600" />
              <span>CSV Sheet</span>
            </button>
          </div>
        </div>

        {/* Step 3: Export Settings Toggles */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            3. Advanced Configuration
          </label>
          <div className="space-y-2 text-xs text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAIInsights}
                onChange={(e) => setIncludeAIInsights(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Include AI Strategic Syntheses & Recommendations</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCharts}
                onChange={(e) => setIncludeCharts(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Include Behavioral Radar & Visual Matrices</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeMetadata}
                onChange={(e) => setIncludeMetadata(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Include Generation Timestamps and Project Metadata</span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-sm transition-all disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {isExporting ? 'Preparing File...' : `Download ${exportFormat.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
};
