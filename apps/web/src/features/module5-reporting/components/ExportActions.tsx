import React, { useState } from 'react';
import { Download, FileJson, FileText, Loader2 } from 'lucide-react';
import { useExportReport } from '../api';
import { Module5Report } from '../types';

export function ExportActions({ project_id, report }: { project_id: string, report: Module5Report }) {
  const { trigger: triggerExport, isMutating } = useExportReport(project_id, report.id);
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setDownloadingFormat(format);
    try {
      const result = await triggerExport({ format });
      
      // If it immediately completes (sync), trigger the download URL
      // In a real app we might poll if it returns PENDING.
      if (result.status === 'COMPLETED') {
        const downloadUrl = `/api/v1/projects/${project_id}/module5-reports/exports/${result.id}/download`;
        window.open(downloadUrl, '_blank');
      }
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to export report.");
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button 
        onClick={() => handleExport('PDF')}
        disabled={isMutating}
        className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 font-bold text-sm rounded-lg border border-red-200 transition-colors disabled:opacity-50"
      >
        {downloadingFormat === 'PDF' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        Export PDF
      </button>

      <button 
        onClick={() => handleExport('MD')}
        disabled={isMutating}
        className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 hover:bg-gray-100 font-bold text-sm rounded-lg border border-gray-200 transition-colors disabled:opacity-50"
      >
        {downloadingFormat === 'MD' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
        Export Markdown
      </button>

      <button 
        onClick={() => handleExport('JSON')}
        disabled={isMutating}
        className="flex items-center gap-2 px-4 py-2 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 font-bold text-sm rounded-lg border border-yellow-200 transition-colors disabled:opacity-50"
      >
        {downloadingFormat === 'JSON' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileJson className="w-4 h-4" />}
        Export JSON
      </button>
    </div>
  );
}
