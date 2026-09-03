import React, { useState } from 'react';
import { Download, FileJson, FileText, ChevronDown } from 'lucide-react';

interface Props {
  projectId: string;
  architectureId: string;
  reportId: string;
}

export function ExportDropdown({ projectId, architectureId, reportId }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
  const exportUrl = `${baseUrl}/projects/${projectId}/module6-architectures/${architectureId}/reports/${reportId}`;
  
  const handleExport = (type: 'pdf' | 'json' | 'markdown') => {
    window.open(`${exportUrl}/${type}`, '_blank');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-bold text-sm rounded-lg shadow-sm hover:bg-indigo-700 transition-colors"
      >
        <Download className="w-4 h-4" /> Export Report <ChevronDown className="w-4 h-4 ml-1" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          <button 
            onClick={() => handleExport('pdf')}
            className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm font-medium text-gray-700 hover:bg-gray-50 border-b border-gray-100"
          >
            <Download className="w-4 h-4 text-red-500" /> Export PDF
          </button>
          <button 
            onClick={() => handleExport('markdown')}
            className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm font-medium text-gray-700 hover:bg-gray-50 border-b border-gray-100"
          >
            <FileText className="w-4 h-4 text-blue-500" /> Export Markdown
          </button>
          <button 
            onClick={() => handleExport('json')}
            className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FileJson className="w-4 h-4 text-amber-500" /> Export JSON
          </button>
        </div>
      )}
    </div>
  );
}
