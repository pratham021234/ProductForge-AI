'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  useRoadmapData,
  useUpdateRoadmap,
  useGenerateRoadmap,
} from '@/features/roadmap/api';
import { RoadmapFeature } from '@/features/roadmap/types';

// 11 Modular Roadmap Sections
import { RoadmapExecutiveOverview } from '@/features/roadmap/components/RoadmapExecutiveOverview';
import { RoadmapTimelineView } from '@/features/roadmap/components/RoadmapTimelineView';
import { QuarterlyPlanningWorkspace } from '@/features/roadmap/components/QuarterlyPlanningWorkspace';
import { SprintPlanningBoard } from '@/features/roadmap/components/SprintPlanningBoard';
import { MilestoneTrackingSystem } from '@/features/roadmap/components/MilestoneTrackingSystem';
import { RoadmapGanttView } from '@/features/roadmap/components/RoadmapGanttView';
import { RoadmapDependencyGraph } from '@/features/roadmap/components/RoadmapDependencyGraph';
import { ReleasePlanningCenter } from '@/features/roadmap/components/ReleasePlanningCenter';
import { RoadmapAnalyticsDashboard } from '@/features/roadmap/components/RoadmapAnalyticsDashboard';
import { RoadmapExportCenter } from '@/features/roadmap/components/RoadmapExportCenter';
import { RoadmapVersionHistory } from '@/features/roadmap/components/RoadmapVersionHistory';

import {
  ArrowLeft,
  Loader2,
  Sparkles,
  LayoutDashboard,
  Calendar,
  Layers,
  Zap,
  Flag,
  BarChart3,
  GitBranch,
  ShieldCheck,
  TrendingUp,
  Share2,
  History,
} from 'lucide-react';
import { toast } from 'sonner';

type ActiveRoadmapTab =
  | 'overview'
  | 'timeline'
  | 'quarterly'
  | 'sprints'
  | 'milestones'
  | 'gantt'
  | 'dependencies'
  | 'releases'
  | 'versions'
  | 'analytics'
  | 'export';

export default function MasterRoadmapPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: roadmap, isLoading, error } = useRoadmapData(projectId);
  const updateRoadmap = useUpdateRoadmap(projectId);
  const generateRoadmap = useGenerateRoadmap(projectId);

  const [activeTab, setActiveTab] = useState<ActiveRoadmapTab>('overview');
  const [selectedFeature, setSelectedFeature] = useState<RoadmapFeature | null>(null);

  const handleUpdateRoadmap = async (updated: any) => {
    await updateRoadmap.mutateAsync(updated);
  };

  const handleRegenerateRoadmap = async () => {
    try {
      await generateRoadmap.mutateAsync();
      toast.success('Roadmap regenerated with fresh project intelligence!');
    } catch {
      toast.error('Failed to regenerate roadmap.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Strategic Roadmap Engine...</p>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-8 text-center space-y-3">
          <h3 className="text-base font-bold">Error Loading Strategic Roadmap</h3>
          <p className="text-xs text-rose-600">Could not retrieve roadmap data for this project.</p>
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

  const tabs: { id: ActiveRoadmapTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'overview', label: 'Executive Overview', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'timeline', label: 'Timeline View', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'quarterly', label: 'Quarterly Planner', icon: <Layers className="w-3.5 h-3.5" />, badge: `${roadmap?.quarters?.length || 4} Quarters` },
    { id: 'sprints', label: 'Sprint Board', icon: <Zap className="w-3.5 h-3.5" />, badge: `${roadmap?.sprints?.length || 5} Sprints` },
    { id: 'milestones', label: 'Milestones', icon: <Flag className="w-3.5 h-3.5" />, badge: `${roadmap?.milestones?.length || 5}` },
    { id: 'gantt', label: 'Gantt Chart', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'dependencies', label: 'Dependency Map', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'releases', label: 'Releases', icon: <ShieldCheck className="w-3.5 h-3.5" />, badge: `${roadmap?.releases?.length || 3}` },
    { id: 'versions', label: 'Version History', icon: <History className="w-3.5 h-3.5" />, badge: 'v3.0' },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'export', label: 'Export Hub', icon: <Share2 className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header Bar */}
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
                Strategic Roadmap Engine
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                Health Score: {roadmap.roadmap_health_score || 88}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Multi-quarter delivery plan, sprint cadence, milestone tracking, and release management.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRegenerateRoadmap}
              disabled={generateRoadmap.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${generateRoadmap.isPending ? 'animate-spin' : ''}`} />
              {generateRoadmap.isPending ? 'Regenerating...' : 'Regenerate Roadmap AI'}
            </button>
          </div>
        </div>

        {/* 11-Tab Navigation Strip */}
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
        <div className="min-h-[600px]">
          {activeTab === 'overview' && (
            <RoadmapExecutiveOverview
              roadmap={roadmap}
              onNavigateTab={(t: any) => setActiveTab(t)}
            />
          )}

          {activeTab === 'timeline' && (
            <RoadmapTimelineView
              roadmap={roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'quarterly' && (
            <QuarterlyPlanningWorkspace
              roadmap={roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'sprints' && (
            <SprintPlanningBoard
              roadmap={roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'milestones' && (
            <MilestoneTrackingSystem
              roadmap={roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
            />
          )}

          {activeTab === 'gantt' && (
            <RoadmapGanttView
              roadmap={roadmap}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'dependencies' && (
            <RoadmapDependencyGraph
              roadmap={roadmap}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'releases' && (
            <ReleasePlanningCenter
              roadmap={roadmap}
              onUpdateRoadmap={handleUpdateRoadmap}
            />
          )}

          {activeTab === 'versions' && (
            <RoadmapVersionHistory projectId={projectId} />
          )}

          {activeTab === 'analytics' && (
            <RoadmapAnalyticsDashboard roadmap={roadmap} />
          )}

          {activeTab === 'export' && (
            <RoadmapExportCenter projectId={projectId} roadmap={roadmap} />
          )}
        </div>
      </div>
    </div>
  );
}
