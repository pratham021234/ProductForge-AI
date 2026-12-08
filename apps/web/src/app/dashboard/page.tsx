'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth';
import { useDashboardData } from '@/hooks/useDashboard';
import { useProjects } from '@/hooks/useProjects';

import { ProjectHealthScoreCard } from '@/components/dashboard/ProjectHealthScoreCard';
import { ProjectProgressSection } from '@/components/dashboard/ProjectProgressSection';
import { AIInsightsWidget } from '@/components/dashboard/AIInsightsWidget';
import { WorkflowPipelineTracker } from '@/components/dashboard/WorkflowPipelineTracker';
import { DashboardSummaryMetrics } from '@/components/dashboard/DashboardSummaryMetrics';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { QuickActionsPanel } from '@/components/dashboard/QuickActionsPanel';
import { DashboardProjectSelector } from '@/components/dashboard/DashboardProjectSelector';
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { DashboardErrorState } from '@/components/dashboard/DashboardErrorState';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

import {
  Sparkles,
  FolderKanban,
  Plus,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  Zap,
  Activity,
  Layers
} from 'lucide-react';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

  const {
    data: dashboard,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardData({ projectId: selectedProjectId });

  const { data: recentProjectsData } = useProjects({ size: 5 });
  const recentProjects = recentProjectsData?.items || [];

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return <DashboardErrorState error={error} onRetry={() => refetch()} />;
  }

  const hasProjects = (dashboard?.metrics?.total_projects || 0) > 0;
  const activeProjectName = dashboard?.active_project_name;

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Dashboard Top Command Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Command Center
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              AI Product OS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.first_name || 'Innovator'}</span>. Here is your platform intelligence overview.
          </p>
        </div>

        {/* Project Selector & Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <DashboardProjectSelector
            selectedProjectId={selectedProjectId}
            onSelectProject={(id) => setSelectedProjectId(id)}
          />

          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </Link>
        </div>
      </div>

      {/* 2. Zero-Project Onboarding Experience */}
      {!hasProjects ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 mb-2">
            <FolderKanban className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Start Your First AI Product Workspace
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            ProductForge AI will orchestrate market validation, rival discovery, ICP persona modeling, MVP scoping, delivery roadmaps, and architecture blueprints.
          </p>
          <div className="pt-4">
            <Link
              href="/dashboard/projects/new"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition-all hover:scale-105"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Project</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* 3. Executive KPI Summary Metrics */}
          <DashboardSummaryMetrics metrics={dashboard?.metrics} />

          {/* 4. Health Score & Instant Actions Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <ProjectHealthScoreCard
                healthScore={dashboard?.health_score}
                projectName={activeProjectName}
              />
            </div>
            <div className="lg:col-span-5">
              <QuickActionsPanel projectId={dashboard?.active_project_id} />
            </div>
          </div>

          {/* 5. 9-Module Progress Visualization */}
          <ProjectProgressSection summary={dashboard?.modules_progress} />

          {/* 6. Cross-Module Workflow Pipeline & Dependency Tracker */}
          <WorkflowPipelineTracker workflow={dashboard?.workflow_tracking} />

          {/* 7. AI Insights Widget & Activity Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <AIInsightsWidget
                insights={dashboard?.ai_insights}
                projectId={dashboard?.active_project_id}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
              />
            </div>
            <div className="lg:col-span-5">
              <ActivityFeed
                initialActivities={dashboard?.recent_activity}
                projectId={dashboard?.active_project_id}
              />
            </div>
          </div>

          {/* 8. 30-Day Platform Analytics & Recent Projects */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 30-Day Chart */}
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Platform Intelligence Velocity (Last 30 Days)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Growth of startup iterations, report generation, and agent executions.
                  </p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {dashboard?.usage_analytics?.length || 0}-day window
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dashboard?.usage_analytics}>
                    <defs>
                      <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorAnalyses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        fontSize: '12px'
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                    />
                    <Area
                      name="Active Workspaces"
                      type="monotone"
                      dataKey="projects"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorProjects)"
                    />
                    <Area
                      name="Intelligence Analyses"
                      type="monotone"
                      dataKey="analyses"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorAnalyses)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Active Projects List */}
            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Active Projects
                  </h3>
                  <Link
                    href="/dashboard/projects"
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>View all</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentProjects.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No active projects found.
                    </div>
                  ) : (
                    recentProjects.slice(0, 5).map((project: any) => (
                      <Link
                        key={project.id}
                        href={`/dashboard/projects/${project.id}`}
                        className="group py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl px-2 transition-colors"
                      >
                        <div className="min-w-0 pr-3">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                            {project.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                            {project.industry || 'General SaaS'} • Updated {new Date(project.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                          {project.status || 'Active'}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                <Link
                  href="/dashboard/projects/new"
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Workspace</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
