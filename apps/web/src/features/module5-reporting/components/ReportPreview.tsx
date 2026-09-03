import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Module5Report } from '../types';
import { ExportActions } from './ExportActions';

export function ReportPreview({ report }: { report: Module5Report }) {
  
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-[800px]">
      
      {/* Header with Export Buttons */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between shrink-0">
        <div>
          <h3 className="font-bold text-gray-900">Report Preview</h3>
          <p className="text-xs text-gray-500 font-medium">Read-only view of the generated Markdown</p>
        </div>
        <ExportActions project_id={report.project_id} report={report} />
      </div>

      {/* Markdown Content */}
      <div className="p-8 overflow-y-auto bg-white prose prose-indigo max-w-none flex-1">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {report.compiled_markdown}
        </ReactMarkdown>
      </div>

    </div>
  );
}
