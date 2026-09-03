'use client';

import React from 'react';
import Link from 'next/link';
import { ApiExplorer } from '@/components/architecture/api-explorer/ApiExplorer';
import { useArchitectureData } from '@/features/architecture/api';
import { ArrowLeft, Loader2, Code } from 'lucide-react';

export default function StandaloneApiPage() {
  const projectId = 'default-project-id';
  const { data: arch, isLoading } = useArchitectureData(projectId);

  if (isLoading || !arch) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/architecture"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Architecture Hub
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">API Design & OpenAPI 3.x Explorer</h1>
        <p className="text-xs text-slate-500">REST API schemas, authentication guards, request/response bodies, and HTTP status codes.</p>
      </div>
      <ApiExplorer
        endpoints={arch.api_endpoints || []}
        selectedEndpointId={null}
        onSelectEndpoint={() => {}}
      />
    </div>
  );
}
