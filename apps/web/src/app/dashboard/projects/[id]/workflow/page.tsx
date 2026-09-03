'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useProject } from '@/hooks/useProjects';
import { useWorkflowTelemetry, useRunWorkflow } from '@/features/workflows/api';
import { useWorkflowStore, WorkflowViewTab } from '@/stores/workflow-store';

// Modular Components
import { WorkflowProgressHeader } from '@/components/workflows/WorkflowProgressHeader';
import { WorkflowGraph } from '@/components/workflows/WorkflowGraph';
import { AgentDrawer } from '@/components/workflows/AgentDrawer';
import { AgentLogsPanel } from '@/components/workflows/AgentLogsPanel';
import { WorkflowTimeline } from '@/components/workflows/WorkflowTimeline';
import { WorkflowMetricsDashboard } from '@/components/workflows/WorkflowMetricsDashboard';
import { WorkflowHistoryTable } from '@/components/workflows/WorkflowHistoryTable';

import {
  ArrowLeft,
  Loader2,
  GitGraph,
  History,
  Terminal,
  BarChart3,
  ListOrdered,
  Sparkles,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProjectWorkflowPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: project } = useProject(projectId);
  const { data: telemetry, isLoading, error } = useWorkflowTelemetry(projectId);
  const runWorkflow = useRunWorkflow(projectId);

  const {
    activeTab,
    setActiveTab,
    selectedAgentId,
    setSelectedAgentId,
    isDrawerOpen,
    setIsDrawerOpen,
  } = useWorkflowStore();

  const handleRun = async () => {
    try {
      await runWorkflow.mutateAsync({ idea: project?.name });
      toast.success('Triggered autonomous multi-agent execution!');
    } catch {
      toast.error('Failed to trigger workflow execution.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">
          Loading Multi-Agent Orchestration Observability...
        </p>
      </div>
    );
  }

  if (error || !telemetry) {
    return (
      <div className="p-8 text-center space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Failed to load workflow telemetry</h3>
        <p className="text-xs text-slate-500">Please check your network connection and retry.</p>
      </div>
    );
  }

  const selectedNode =
    telemetry.nodes.find((n) => n.id === selectedAgentId) || telemetry.nodes[0] || null;

  const tabs: { id: WorkflowViewTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'graph', label: 'DAG Workflow Graph', icon: <GitGraph className="w-3.5 h-3.5" />, badge: '9 Nodes' },
    { id: 'timeline', label: 'Execution Timeline', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'logs', label: 'Agent Runtime Logs', icon: <Terminal className="w-3.5 h-3.5" />, badge: `${telemetry.logs.length}` },
    { id: 'metrics', label: 'Latency Metrics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'history', label: 'Run History', icon: <ListOrdered className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header Navigation */}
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
                Agent Workflow Observability Center
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                LangGraph v2.0 Live
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Visual DAG orchestration, execution telemetry, real-time agent reasoning, and sub-agent output inspection.
            </p>
          </div>
        </div>

        {/* Live Progress Bar */}
        <WorkflowProgressHeader
          progress={telemetry.workflow_progress}
          completedCount={telemetry.metrics.completed_agents}
          totalCount={telemetry.metrics.total_agents}
          status={telemetry.workflow_status}
          totalDuration={telemetry.metrics.total_duration_seconds}
          isExecuting={runWorkflow.isPending}
          onRunWorkflow={handleRun}
        />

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

        {/* Dynamic Tab Body */}
        <div className="min-h-[500px]">
          {activeTab === 'graph' && (
            <WorkflowGraph
              nodes={telemetry.nodes}
              selectedAgentId={selectedAgentId}
              onSelectAgent={(id) => setSelectedAgentId(id)}
            />
          )}

          {activeTab === 'timeline' && <WorkflowTimeline timeline={telemetry.timeline} />}

          {activeTab === 'logs' && <AgentLogsPanel logs={telemetry.logs} />}

          {activeTab === 'metrics' && (
            <WorkflowMetricsDashboard metrics={telemetry.metrics} nodes={telemetry.nodes} />
          )}

          {activeTab === 'history' && <WorkflowHistoryTable history={telemetry.history} />}
        </div>

        {/* Agent Details Inspector Drawer */}
        <AgentDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          node={selectedNode}
        />
      </div>
    </div>
  );
}
