"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, FileText } from 'lucide-react';
import { usePRDDocument, useGeneratePRD } from '@/features/prd/api';
import { PRDToolbar } from '@/features/prd/components/PRDToolbar';
import { PRDViewer } from '@/features/prd/components/PRDViewer';

export default function PRDGeneratorPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: prd, isLoading, error } = usePRDDocument(projectId);
  const generatePRD = useGeneratePRD(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Synthesizing Product Intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading PRD</h3>
        <p>There was a problem loading your PRD. Ensure you have built the MVP Scope and Release Roadmap first.</p>
      </div>
    );
  }

  if (!prd) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <FileText className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate AI Product Requirements Document</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our Principal AI Product Manager will compile your validation research, competitor intel, MVP scope, and release plans into a professional 18-section PRD.
          </p>
          <button 
            onClick={() => generatePRD.mutate()}
            disabled={generatePRD.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generatePRD.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
            {generatePRD.isPending ? "Drafting Document..." : "Generate Master PRD"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col relative">
      <PRDToolbar prd={prd} />
      <div className="flex-1 w-full">
        <PRDViewer prd={prd} />
      </div>
    </div>
  );
}
