"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, ArrowDownUp, Download, Play, Compass } from 'lucide-react';
import { 
  useModule5MVPScope, 
  useGenerateModule5MVPScope,
  exportModule5MVPScope
} from '@/features/module5-mvp-scope/api';
import { ScopeDashboard } from '@/features/module5-mvp-scope/components/ScopeDashboard';

export default function Module5MVPScopePage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: scope, isLoading, error } = useModule5MVPScope(projectId);
  const generateScope = useGenerateModule5MVPScope(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading MVP Scope Generator...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Scope</h3>
        <p>There was a problem loading the MVP Scope module.</p>
      </div>
    );
  }

  if (!scope || !scope.items || scope.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <Compass className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate MVP Scope</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our AI Product Manager will evaluate your prioritized features against customer value, business goals, and effort to recommend exactly what to build for your MVP launch.
          </p>
          <button 
            onClick={() => generateScope.mutate()}
            disabled={generateScope.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generateScope.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {generateScope.isPending ? "Generating Scope..." : "Run PM Agent"}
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
            <h1 className="text-2xl font-bold text-gray-900">MVP Scope</h1>
            <p className="text-sm text-gray-500 mt-1">
              AI-generated roadmap for your initial launch and beyond.
            </p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => exportModule5MVPScope(projectId, 'markdown')}
              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" /> Export Document
            </button>
            <button 
              onClick={() => generateScope.mutate()}
              disabled={generateScope.isPending}
              className="inline-flex items-center gap-2 bg-indigo-600 border border-transparent text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {generateScope.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Re-Evaluate Scope
            </button>
          </div>
        </div>

        <ScopeDashboard scope={scope} />

      </div>
    </div>
  );
}
