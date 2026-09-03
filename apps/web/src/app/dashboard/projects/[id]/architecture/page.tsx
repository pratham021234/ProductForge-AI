'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  useArchitectureData,
  useUpdateArchitecture,
  useGenerateArchitecture,
} from '@/features/architecture/api';
import { useArchitectureStore, ArchitectureTab } from '@/stores/architecture-store';

// 8 Modular Architecture Views
import { ArchitectureOverviewDashboard } from '@/components/architecture/overview/ArchitectureOverviewDashboard';
import { MermaidRenderer } from '@/components/architecture/mermaid-renderer';
import { SchemaExplorer } from '@/components/architecture/schema-explorer/SchemaExplorer';
import { ApiExplorer } from '@/components/architecture/api-explorer/ApiExplorer';
import { InfrastructureView } from '@/components/architecture/infrastructure/InfrastructureView';
import { ArchitectureInsightsPanel } from '@/components/architecture/insights/ArchitectureInsightsPanel';
import { ArchitectureComparison } from '@/components/architecture/comparison/ArchitectureComparison';
import { ArchitectureExportCenter } from '@/components/architecture/export-center/ArchitectureExportCenter';

import {
  ArrowLeft,
  Loader2,
  Sparkles,
  LayoutDashboard,
  Share2,
  Database,
  Code,
  Server,
  Lightbulb,
  Layers,
  Download,
  Cpu,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MasterArchitecturePage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: arch, isLoading, error } = useArchitectureData(projectId);
  const updateArch = useUpdateArchitecture(projectId);
  const generateArch = useGenerateArchitecture(projectId);

  const {
    activeTab,
    setActiveTab,
    selectedTable,
    setSelectedTable,
    selectedEndpointId,
    setSelectedEndpointId,
  } = useArchitectureStore();

  const handleRegenerate = async () => {
    try {
      await generateArch.mutateAsync();
      toast.success('Architecture blueprint re-synthesized with updated project scope!');
    } catch {
      toast.error('Failed to regenerate architecture.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Technical Architecture Engine...</p>
      </div>
    );
  }

  if (error || !arch) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-8 text-center space-y-3">
          <h3 className="text-base font-bold">Error Loading Architecture</h3>
          <p className="text-xs text-rose-600">Could not retrieve system architecture specifications for this project.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 shadow-xs"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: ArchitectureTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'overview', label: 'Overview & Stack', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'system', label: 'System Topology', icon: <Cpu className="w-3.5 h-3.5" />, badge: 'Mermaid' },
    { id: 'er_diagram', label: 'ER Diagram', icon: <Share2 className="w-3.5 h-3.5" />, badge: 'ER' },
    { id: 'database', label: 'Database Schema', icon: <Database className="w-3.5 h-3.5" />, badge: `${arch.database_tables?.length || 0} Tables` },
    { id: 'apis', label: 'API Explorer', icon: <Code className="w-3.5 h-3.5" />, badge: `${arch.api_endpoints?.length || 0} Routes` },
    { id: 'infrastructure', label: 'Infrastructure & Costs', icon: <Server className="w-3.5 h-3.5" /> },
    { id: 'insights', label: 'AI Insights (ADRs)', icon: <Lightbulb className="w-3.5 h-3.5" /> },
    { id: 'comparison', label: 'Version Diff', icon: <Layers className="w-3.5 h-3.5" />, badge: 'v1-v2' },
    { id: 'export', label: 'Export Center', icon: <Download className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <Link
              href={`/dashboard/projects/${projectId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Project Overview
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                System Architecture & Engineering Suite
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                100% Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Cloud-native microservices topology, relational database DDL, OpenAPI specifications, and infrastructure costing.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRegenerate}
              disabled={generateArch.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${generateArch.isPending ? 'animate-spin' : ''}`} />
              {generateArch.isPending ? 'Re-Generating...' : 'Re-Generate Architecture AI'}
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex space-x-1.5 bg-slate-200/70 p-1.5 rounded-2xl w-fit overflow-x-auto shadow-inner text-xs font-bold max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold ${
                    activeTab === tab.id ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content Rendering */}
        <div className="min-h-[600px]">
          {activeTab === 'overview' && (
            <ArchitectureOverviewDashboard
              architecture={arch}
              onNavigateTab={(t: any) => setActiveTab(t)}
            />
          )}

          {activeTab === 'system' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">System Architecture Topology</h3>
                  <p className="text-xs text-slate-500">
                    High-level cloud microservices, API gateway, cache layers, and vector intelligence tier.
                  </p>
                </div>
              </div>
              <MermaidRenderer code={arch.system_architecture} title="System Architecture Topology" />
            </div>
          )}

          {activeTab === 'er_diagram' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Entity Relationship (ER) Diagram</h3>
                  <p className="text-xs text-slate-500">
                    Multi-tenant data models, primary keys, and foreign key relational mapping.
                  </p>
                </div>
              </div>
              <MermaidRenderer code={arch.er_diagram} title="Entity Relationship Diagram" />
            </div>
          )}

          {activeTab === 'database' && (
            <SchemaExplorer
              tables={arch.database_tables || []}
              selectedTable={selectedTable}
              onSelectTable={setSelectedTable}
            />
          )}

          {activeTab === 'apis' && (
            <ApiExplorer
              endpoints={arch.api_endpoints || []}
              selectedEndpointId={selectedEndpointId}
              onSelectEndpoint={setSelectedEndpointId}
            />
          )}

          {activeTab === 'infrastructure' && (
            <InfrastructureView profiles={arch.infrastructure?.profiles || []} />
          )}

          {activeTab === 'insights' && (
            <ArchitectureInsightsPanel insights={arch.insights || []} />
          )}

          {activeTab === 'comparison' && (
            <ArchitectureComparison versions={arch.versions || []} />
          )}

          {activeTab === 'export' && (
            <ArchitectureExportCenter projectId={projectId} architecture={arch} />
          )}
        </div>
      </div>
    </div>
  );
}
