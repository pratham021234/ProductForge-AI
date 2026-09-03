"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, ArrowDownUp, Download, Play } from 'lucide-react';
import { 
  useModule5Priorities, 
  useGenerateModule5Priorities,
  exportModule5Priorities
} from '@/features/module5-prioritization/api';
import { PrioritizationTable } from '@/features/module5-prioritization/components/PrioritizationTable';
import { PrioritizationDashboard } from '@/features/module5-prioritization/components/PrioritizationDashboard';

export default function Module5PrioritizationPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: priorities, isLoading, error } = useModule5Priorities(projectId);
  const generatePriorities = useGenerateModule5Priorities(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading Prioritization Engine...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Priorities</h3>
        <p>There was a problem loading the prioritization module.</p>
      </div>
    );
  }

  if (!priorities || priorities.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <ArrowDownUp className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Prioritize MVP Features</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our AI Agent will evaluate your extracted features using RICE, ICE, and MoSCoW frameworks to determine the exact scope for your MVP.
          </p>
          <button 
            onClick={() => generatePriorities.mutate()}
            disabled={generatePriorities.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generatePriorities.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {generatePriorities.isPending ? "Scoring Features..." : "Run Prioritization Engine"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">MVP Prioritization</h1>
            <p className="text-sm text-gray-500 mt-1">
              RICE, ICE, and MoSCoW rankings mapped to your market context.
            </p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => exportModule5Priorities(projectId, 'markdown')}
              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" /> Export Report
            </button>
            <button 
              onClick={() => generatePriorities.mutate()}
              disabled={generatePriorities.isPending}
              className="inline-flex items-center gap-2 bg-indigo-600 border border-transparent text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {generatePriorities.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Re-Run Prioritization
            </button>
          </div>
        </div>

        <PrioritizationDashboard priorities={priorities} />

        <div className="mt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Master Ranking List</h3>
          <PrioritizationTable priorities={priorities} />
        </div>

      </div>
    </div>
  );
}
