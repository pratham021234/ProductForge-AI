'use client';

import React from 'react';
import Link from 'next/link';
import { SchemaExplorer } from '@/components/architecture/schema-explorer/SchemaExplorer';
import { useArchitectureData, useUpdateArchitecture } from '@/features/architecture/api';
import { ArrowLeft, Loader2, Database } from 'lucide-react';

export default function StandaloneSchemaPage() {
  const projectId = 'default-project-id';
  const { data: arch, isLoading } = useArchitectureData(projectId);
  const updateArch = useUpdateArchitecture(projectId);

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
        <h1 className="text-2xl font-black text-slate-900">Database Schema Explorer & SQL DDL</h1>
        <p className="text-xs text-slate-500">PostgreSQL relational models, column constraints, indexes, and generated SQL scripts.</p>
      </div>
      <SchemaExplorer
        tables={arch.database_tables || []}
        selectedTable={null}
        onSelectTable={() => {}}
      />
    </div>
  );
}
