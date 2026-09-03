'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Download, RefreshCw, Search, Share2, Printer, FileText, FileJson, ChevronDown, Clock } from 'lucide-react';
import ReportStatusBadge from '@/components/reports/ReportStatusBadge';
import ShareDialog from '@/components/reports/ShareDialog';
import VersionHistoryDrawer from '@/components/reports/VersionHistoryDrawer';
import CompareView from '@/components/reports/CompareView';

interface ReportHeaderProps {
  project: any;
  report: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function ReportHeader({ project, report, onRegenerate, isGenerating }: ReportHeaderProps) {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<{v1: string, v2: string} | null>(null);

  const formattedDate = report?.created_at ? new Date(report.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  }) : '';

  const formattedUpdate = report?.updated_at ? new Date(report.updated_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  }) : '';

  const handleExport = async (format: 'pdf' | 'markdown' | 'json') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/v1/projects/${project.id}/reports/${report.id}/export/${format}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(`Failed to export ${format}`);
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `productforge-report-v${report.current_version}.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert(`Unable to export ${format}.`);
    }
    setIsExportMenuOpen(false);
  };

  const handleCopyMarkdown = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/v1/projects/${project.id}/reports/${report.id}/export/markdown`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch markdown');
      
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      alert('Markdown copied to clipboard.');
    } catch (err) {
      console.error(err);
      alert('Unable to access clipboard. Please use Download Markdown instead.');
    }
    setIsExportMenuOpen(false);
  };

  return (
    <header className="bg-white border-b sticky top-0 z-40">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        <div className="flex items-center min-w-0 flex-1">
          <nav className="hidden sm:flex text-sm text-gray-500 font-medium mr-6" aria-label="Breadcrumb">
            <Link href={`/dashboard/projects/${project?.id}`} className="hover:text-gray-900 truncate max-w-[150px]">
              {project?.name || 'Project'}
            </Link>
            <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0 text-gray-400" />
            <Link href={`/dashboard/projects/${project?.id}/reports`} className="hover:text-gray-900">
              Reports
            </Link>
          </nav>

          <div className="h-8 w-px bg-gray-200 mr-6 hidden sm:block" />

          <div className="flex flex-col truncate">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900 truncate">{report?.title || report?.name}</h1>
              <ReportStatusBadge status={report?.status || 'DRAFT'} />
            </div>
            <div className="text-xs text-gray-500 mt-0.5 flex gap-4">
              <span>Generated: {formattedDate}</span>
              <span className="hidden sm:inline">Last updated: {formattedUpdate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 ml-6 shrink-0">
          <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition border border-transparent hover:border-gray-200">
            <Search className="w-5 h-5" />
          </button>
          
          <div className="relative hidden sm:block">
            <button 
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 transition shadow-sm"
            >
              <Download className="w-4 h-4" />
              Export
              <ChevronDown className="w-3 h-3 text-gray-400 ml-1" />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 z-50">
                <div className="py-1">
                  <button onClick={() => handleExport('pdf')} className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700">
                    <FileText className="mr-3 h-4 w-4 text-gray-400 group-hover:text-indigo-500" /> Download PDF
                  </button>
                  <button onClick={handleCopyMarkdown} className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700">
                    <FileText className="mr-3 h-4 w-4 text-gray-400 group-hover:text-indigo-500" /> Copy Markdown
                  </button>
                  <button onClick={() => handleExport('markdown')} className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700">
                    <Download className="mr-3 h-4 w-4 text-gray-400 group-hover:text-indigo-500" /> Download Markdown
                  </button>
                  <button onClick={() => handleExport('json')} className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700">
                    <FileJson className="mr-3 h-4 w-4 text-gray-400 group-hover:text-indigo-500" /> Export JSON
                  </button>
                </div>
                <div className="py-1">
                  <button onClick={() => { window.print(); setIsExportMenuOpen(false); }} className="group flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700">
                    <Printer className="mr-3 h-4 w-4 text-gray-400 group-hover:text-indigo-500" /> Print Report
                  </button>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => setIsShareOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 transition shadow-sm"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>

          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition shadow-sm border border-indigo-100"
          >
            <Clock className="w-4 h-4" />
            History
          </button>

          <button
            onClick={onRegenerate}
            disabled={isGenerating || report?.status === 'GENERATING'}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {isGenerating ? 'Aggregating...' : 'Refresh All'}
            </span>
          </button>
        </div>

      </div>

      <ShareDialog 
        projectId={project?.id}
        reportId={report?.id}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />

      <VersionHistoryDrawer
        projectId={project?.id}
        reportId={report?.id}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onCompare={(v1, v2) => setCompareIds({v1, v2})}
      />

      {compareIds && (
        <CompareView
          projectId={project?.id}
          reportId={report?.id}
          v1Id={compareIds.v1}
          v2Id={compareIds.v2}
          onClose={() => setCompareIds(null)}
        />
      )}
    </header>
  );
}
