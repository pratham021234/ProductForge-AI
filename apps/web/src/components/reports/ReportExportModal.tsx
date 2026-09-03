'use client';

import React, { useState } from 'react';
import {
  Download,
  FileText,
  FileCode,
  Layers,
  Sparkles,
  Check,
  X,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchReportExport } from '@/features/reports/api';

interface ReportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  reportId: string;
  reportName: string;
}

export const ReportExportModal: React.FC<ReportExportModalProps> = ({
  isOpen,
  onClose,
  projectId,
  reportId,
  reportName,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'markdown' | 'json'>('pdf');
  const [pdfStyle, setPdfStyle] = useState<'executive' | 'investor' | 'technical'>('executive');
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      if (selectedFormat === 'pdf') {
        window.print();
        toast.success('Generated print/PDF document view!');
      } else {
        const textData = await fetchReportExport(projectId, reportId, selectedFormat);
        const mime = selectedFormat === 'json' ? 'application/json' : 'text/markdown';
        const ext = selectedFormat === 'json' ? 'json' : 'md';
        const blob = new Blob([typeof textData === 'object' ? JSON.stringify(textData, null, 2) : textData], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportName.toLowerCase().replace(/\s+/g, '_')}_${reportId}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Downloaded ${selectedFormat.toUpperCase()} report!`);
      }
      onClose();
    } catch {
      toast.error('Failed to export report document.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <Download className="w-4 h-4" />
            <span>Export Document Hub</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-black text-slate-900">Export "{reportName}"</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select presentation styling, format type, and document cover options.
          </p>
        </div>

        {/* Format Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 block">Export Format</label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'pdf', label: 'PDF Document', desc: 'Printable executive deck', icon: Printer },
              { id: 'markdown', label: 'Markdown (.md)', desc: 'GitHub & Notion ready', icon: FileText },
              { id: 'json', label: 'JSON Dataset', desc: 'Raw normalized data', icon: FileCode },
            ].map((fmt) => (
              <button
                key={fmt.id}
                onClick={() => setSelectedFormat(fmt.id as any)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-20 ${
                  selectedFormat === fmt.id
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-500/20 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <fmt.icon className={`w-4 h-4 ${selectedFormat === fmt.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="text-xs">{fmt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* PDF Styling Options */}
        {selectedFormat === 'pdf' && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-700 block">PDF Presentation Style</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'executive', label: 'Executive Deck', desc: 'Sleek dark cover & metrics' },
                { id: 'investor', label: 'Investor Memo', desc: 'TAM & defensibility focus' },
                { id: 'technical', label: 'Engineering Spec', desc: 'Architecture & schemas' },
              ].map((style) => (
                <button
                  key={style.id}
                  onClick={() => setPdfStyle(style.id as any)}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                    pdfStyle === style.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block font-bold">{style.label}</span>
                  <span className="text-[10px] text-slate-400 block">{style.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Generating Document...' : `Export ${selectedFormat.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
};
