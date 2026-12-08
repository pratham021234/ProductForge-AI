import React, { useState } from 'react';
import { Download, FileText, Code, File } from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { toast } from 'sonner';

export function ExportMenu({ projectId }: { projectId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExport = async (format: 'pdf' | 'markdown' | 'json') => {
    try {
      const response = await api.post(
        `/research/${projectId}/export/${format}`,
        undefined,
        { responseType: 'blob' }
      );
      const blob = response.data instanceof Blob ? response.data : new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `research_report_${projectId}.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Failed to export ${format.toUpperCase()}`));
    }
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
      >
        <Download className="w-4 h-4" /> Export Report
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-2">
            <button 
              onClick={() => handleExport('pdf')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <File className="w-4 h-4 text-red-500" /> Export as PDF
            </button>
            <button 
              onClick={() => handleExport('markdown')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-blue-500" /> Export as Markdown
            </button>
            <button 
              onClick={() => handleExport('json')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <Code className="w-4 h-4 text-emerald-500" /> Export as JSON
            </button>
          </div>
        </>
      )}
    </div>
  );
}
