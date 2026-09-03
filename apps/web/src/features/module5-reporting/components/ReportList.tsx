import React from 'react';
import { Module5Report } from '../types';
import { FileText, Calendar, ChevronRight } from 'lucide-react';

interface Props {
  reports: Module5Report[];
  selectedReport: Module5Report | null;
  onSelect: (report: Module5Report) => void;
}

export function ReportList({ reports, selectedReport, onSelect }: Props) {
  if (reports.length === 0) {
    return (
      <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-500">
        No reports generated yet. Click "Generate Founder Report" to start.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reports.map((report) => (
        <div
          key={report.id}
          onClick={() => onSelect(report)}
          className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
            selectedReport?.id === report.id
              ? 'bg-indigo-50 border-indigo-200 shadow-sm'
              : 'bg-white border-gray-200 hover:border-indigo-300 hover:shadow-sm'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${selectedReport?.id === report.id ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900">{report.title}</h4>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 font-medium">
                <Calendar className="w-3 h-3" />
                <span>{new Date(report.created_at).toLocaleDateString()} at {new Date(report.created_at).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
          <ChevronRight className={`w-5 h-5 ${selectedReport?.id === report.id ? 'text-indigo-500' : 'text-gray-300'}`} />
        </div>
      ))}
    </div>
  );
}
