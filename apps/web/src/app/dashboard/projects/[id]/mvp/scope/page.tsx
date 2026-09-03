"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Layers, RefreshCw } from 'lucide-react';
import { useMVPScope, useGenerateScope } from '@/features/mvp-scope/api';
import { ScopeSummary } from '@/features/mvp-scope/components/ScopeSummary';
import { MVPScopeBoard } from '@/features/mvp-scope/components/MVPScopeBoard';

export default function MVPScopePage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: scope, isLoading, error } = useMVPScope(projectId);
  const generateScope = useGenerateScope(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Building MVP Scope...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Scope</h3>
        <p>There was a problem loading your MVP scope. Please try refreshing.</p>
      </div>
    );
  }

  if (!scope) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <Layers className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Build MVP Scope</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our AI Product Architect will analyze your prioritized features and automatically group them into a strategic "Build Now", "Build Later", and "Don't Build" launch plan.
          </p>
          <button 
            onClick={() => generateScope.mutate()}
            disabled={generateScope.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generateScope.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Layers className="w-5 h-5" />}
            {generateScope.isPending ? "Generating Strategy..." : "Generate MVP Scope"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">MVP Scope Builder</h1>
            <p className="text-sm text-gray-500 mt-1">Strategic categorization of features for your initial launch.</p>
          </div>
          
          <button 
            onClick={() => generateScope.mutate()}
            disabled={generateScope.isPending}
            className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${generateScope.isPending ? 'animate-spin' : ''}`} /> Regenerate Scope
          </button>
        </div>

        <ScopeSummary scope={scope} />
        
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <MVPScopeBoard scope={scope} projectId={projectId} />
        </div>

      </div>
    </div>
  );
}
