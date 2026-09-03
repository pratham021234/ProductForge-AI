"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Map, RefreshCw, Download } from 'lucide-react';
import { useReleasePlan, useGenerateReleasePlan, downloadReleasePlanExport } from '@/features/release-planning/api';
import { DashboardMetrics } from '@/features/release-planning/components/DashboardMetrics';
import { ReleaseTimeline } from '@/features/release-planning/components/ReleaseTimeline';

export default function ReleasePlanningPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: plan, isLoading, error } = useReleasePlan(projectId);
  const generatePlan = useGenerateReleasePlan(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Drafting Release Roadmap...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Roadmap</h3>
        <p>There was a problem loading your release plan. Please ensure you have generated an MVP Scope first.</p>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <Map className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Release Roadmap</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our AI engine will analyze your MVP scope and deterministic rules to automatically generate product versions, assign sprints, and create milestones.
          </p>
          <button 
            onClick={() => generatePlan.mutate()}
            disabled={generatePlan.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generatePlan.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Map className="w-5 h-5" />}
            {generatePlan.isPending ? "Generating Roadmap..." : "Generate Roadmap"}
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
            <h1 className="text-2xl font-bold text-gray-900">Release Planning</h1>
            <p className="text-sm text-gray-500 mt-1">Strategic roadmap, versions, sprints, and milestones.</p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => downloadReleasePlanExport(projectId)}
              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" /> Export
            </button>
            <button 
              onClick={() => generatePlan.mutate()}
              disabled={generatePlan.isPending}
              className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${generatePlan.isPending ? 'animate-spin' : ''}`} /> Regenerate
            </button>
          </div>
        </div>

        <DashboardMetrics plan={plan} />
        
        <ReleaseTimeline plan={plan} />

      </div>
    </div>
  );
}
