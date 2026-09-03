'use client';

import { useParams, useRouter } from 'next/navigation';
import { useArchitectureReports, useGenerateArchitectureReport } from '@/features/module6-architecture/api';
import { ReportViewer } from '@/features/module6-architecture/components/report/ReportViewer';
import { ExportDropdown } from '@/features/module6-architecture/components/report/ExportDropdown';
import { ArrowLeft, Loader2, RefreshCcw, History } from 'lucide-react';
import { useState } from 'react';
import { ArchitectureReport } from '@/features/module6-architecture/types';

export default function ArchitectureReportPage() {
  const params = useParams();
  const router = useRouter();
  
  const projectId = params.id as string;
  const architectureId = params.architectureId as string;

  const { data, isLoading, mutate } = useArchitectureReports(projectId, architectureId);
  const { trigger: generateReport, isMutating } = useGenerateArchitectureReport(projectId, architectureId);
  
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const reports = data?.data || [];
  
  // Use selected report if available, otherwise the latest report
  const activeReport = selectedReportId 
    ? reports.find(r => r.id === selectedReportId) 
    : reports[0];

  const handleGenerate = async () => {
    try {
      const res = await generateReport();
      if (res?.data) {
        setSelectedReportId(res.data.id);
        mutate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading || isMutating) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center min-h-[500px]">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-6" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Assembling Architecture Blueprint...</h2>
        <p className="text-gray-500 max-w-md text-center">
          Gathering your tech stack, database schema, API specs, infrastructure recommendations, and security reviews into a unified enterprise report.
        </p>
      </div>
    );
  }

  if (!activeReport) {
    return (
      <div className="flex-1 p-8">
        <button 
          onClick={() => router.push(`/dashboard/projects/${projectId}/architecture/${architectureId}`)}
          className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Architecture
        </button>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-4">No Blueprint Generated</h2>
          <p className="text-gray-600 mb-8">
            You haven't generated a final architecture blueprint yet. The blueprint aggregates all your artifacts into a professional, exportable document.
          </p>
          <button 
            onClick={handleGenerate}
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
          >
            Generate Final Blueprint
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 max-w-[1400px] mx-auto w-full">
      
      {/* Header Toolbar */}
      <div className="flex items-center justify-between mb-8 sticky top-0 z-40 bg-gray-50/90 backdrop-blur-md py-4 -mx-8 px-8 border-b border-gray-200">
        
        <div className="flex items-center gap-6">
            <button 
                onClick={() => router.push(`/dashboard/projects/${projectId}/architecture/${architectureId}`)}
                className="p-2 text-gray-400 hover:text-gray-900 bg-white border border-gray-200 rounded-lg shadow-sm transition-colors"
                title="Back to Architecture Dashboard"
            >
                <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
                <h1 className="text-2xl font-black text-gray-900">{activeReport.title}</h1>
                <div className="flex items-center gap-3 text-sm font-medium text-gray-500 mt-1">
                    <span>v{activeReport.version}</span>
                    <span>•</span>
                    <span>Generated {new Date(activeReport.created_at).toLocaleString()}</span>
                </div>
            </div>
        </div>

        <div className="flex items-center gap-4">
            
            <div className="flex items-center gap-2 mr-4 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                <History className="w-4 h-4 text-gray-400" />
                <select 
                    className="text-sm font-bold bg-transparent border-none text-gray-700 focus:ring-0 cursor-pointer pr-8"
                    value={activeReport.id}
                    onChange={(e) => setSelectedReportId(e.target.value)}
                >
                    {reports.map((r: ArchitectureReport) => (
                        <option key={r.id} value={r.id}>
                            Version {r.version} ({new Date(r.created_at).toLocaleDateString()})
                        </option>
                    ))}
                </select>
            </div>

            <button 
                onClick={handleGenerate}
                className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 text-sm font-bold rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            >
                <RefreshCcw className="w-4 h-4" /> Regenerate
            </button>

            <ExportDropdown 
                projectId={projectId} 
                architectureId={architectureId} 
                reportId={activeReport.id} 
            />
        </div>

      </div>

      {/* Main Content */}
      <ReportViewer report={activeReport} />

    </div>
  );
}
