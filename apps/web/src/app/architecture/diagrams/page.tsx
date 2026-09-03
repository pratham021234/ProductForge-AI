'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MermaidRenderer } from '@/components/architecture/mermaid-renderer';
import { useArchitectureData } from '@/features/architecture/api';
import { ArrowLeft, Loader2, Share2, Cpu } from 'lucide-react';

export default function StandaloneDiagramsPage() {
  const projectId = 'default-project-id';
  const { data: arch, isLoading } = useArchitectureData(projectId);
  const [activeDiagram, setActiveDiagram] = useState<'system' | 'er'>('system');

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
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Mermaid Diagram Center</h1>
          <p className="text-xs text-slate-500">Interactive pan-and-zoom visualizations for system topologies and ER schemas.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveDiagram('system')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeDiagram === 'system'
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            System Topology
          </button>
          <button
            onClick={() => setActiveDiagram('er')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeDiagram === 'er'
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            ER Diagram
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 min-h-[500px]">
        {activeDiagram === 'system' ? (
          <MermaidRenderer code={arch.system_architecture || ''} title="System Topology" />
        ) : (
          <MermaidRenderer code={arch.er_diagram || ''} title="ER Diagram" />
        )}
      </div>
    </div>
  );
}
