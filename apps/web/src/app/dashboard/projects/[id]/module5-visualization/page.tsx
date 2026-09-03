'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  useModule5Visualization,
  useUpdateFeaturePriority,
  useGenerateModule5Priorities,
} from '@/features/module5-visualization/api';
import { VisFeature } from '@/features/module5-visualization/types';

// Enhanced Components
import { MVPAnalyticsDashboard } from '@/features/module5-visualization/components/MVPAnalyticsDashboard';
import { MoscowDragDropBoard } from '@/features/module5-visualization/components/MoscowDragDropBoard';
import { RiceScoringView } from '@/features/module5-visualization/components/RiceScoringView';
import { IceScoringView } from '@/features/module5-visualization/components/IceScoringView';
import { FeatureDependencyGraph } from '@/features/module5-visualization/components/FeatureDependencyGraph';
import { FeatureTimeline } from '@/features/module5-visualization/components/FeatureTimeline';
import { FeatureExplorer } from '@/features/module5-visualization/components/FeatureExplorer';
import { FeatureDrawer } from '@/features/module5-visualization/components/FeatureDrawer';

import {
  ArrowLeft,
  Loader2,
  Sparkles,
  LayoutGrid,
  GitBranch,
  Sliders,
  BarChart2,
  Clock,
  Search,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

type ActiveTab = 'analytics' | 'moscow' | 'rice' | 'ice' | 'dependencies' | 'timeline' | 'explorer';

export default function MVPVisualizationPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: visData, isLoading, error } = useModule5Visualization(projectId);
  const updateFeaturePriority = useUpdateFeaturePriority(projectId);
  const generatePriorities = useGenerateModule5Priorities(projectId);

  const [activeTab, setActiveTab] = useState<ActiveTab>('analytics');
  const [selectedFeature, setSelectedFeature] = useState<VisFeature | null>(null);

  const handleUpdateCategory = async (featureId: string, newCategory: string) => {
    await updateFeaturePriority.mutateAsync({
      featureId,
      payload: { moscow_category: newCategory },
    });
  };

  const handleUpdateRiceScore = async (
    featureId: string,
    scores: {
      rice_reach: number;
      rice_impact: number;
      rice_confidence: number;
      rice_effort: number;
    }
  ) => {
    await updateFeaturePriority.mutateAsync({
      featureId,
      payload: scores,
    });
  };

  const handleUpdateIceScore = async (
    featureId: string,
    scores: {
      ice_impact: number;
      ice_confidence: number;
      ice_ease: number;
    }
  ) => {
    await updateFeaturePriority.mutateAsync({
      featureId,
      payload: scores,
    });
  };

  const handleRunPrioritization = async () => {
    try {
      await generatePriorities.mutateAsync();
      toast.success('Prioritization re-calculated with fresh market context!');
    } catch {
      toast.error('Failed to trigger prioritization engine.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading MVP Planning & Prioritization Engine...</p>
      </div>
    );
  }

  if (error || !visData) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-8 text-center space-y-3">
          <h3 className="text-base font-bold">Error Loading MVP Visualization</h3>
          <p className="text-xs text-rose-600">Could not retrieve feature prioritization models for this project.</p>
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

  const { metrics, features } = visData;

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'analytics', label: 'MVP Analytics & KPIs', icon: <BarChart2 className="w-3.5 h-3.5" /> },
    { id: 'moscow', label: 'Drag-and-Drop MoSCoW Board', icon: <LayoutGrid className="w-3.5 h-3.5" />, badge: `${metrics.must_have_count} Must` },
    { id: 'rice', label: 'RICE Visual Scoring', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'ice', label: 'ICE Fast Scoring', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'dependencies', label: 'Feature Dependency Graph', icon: <GitBranch className="w-3.5 h-3.5" />, badge: 'Graph' },
    { id: 'timeline', label: 'Sprint Roadmap Timeline', icon: <Clock className="w-3.5 h-3.5" /> },
    { id: 'explorer', label: 'Feature Explorer', icon: <Search className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Navigation & Header */}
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
                MVP Generator & Prioritization Suite
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                100% Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Drag-and-drop planning, interactive RICE/ICE formulas, and visual dependency graph architecture.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRunPrioritization}
              disabled={generatePriorities.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${generatePriorities.isPending ? 'animate-spin' : ''}`} />
              {generatePriorities.isPending ? 'Re-Scoring...' : 'Run Prioritization AI'}
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex space-x-1.5 bg-slate-200/70 p-1.5 rounded-2xl w-fit overflow-x-auto shadow-inner text-xs font-bold">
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

        {/* Dynamic Tab Content Body */}
        <div className="min-h-[580px]">
          {activeTab === 'analytics' && (
            <MVPAnalyticsDashboard metrics={metrics} features={features} />
          )}

          {activeTab === 'moscow' && (
            <MoscowDragDropBoard
              features={features}
              onFeatureClick={setSelectedFeature}
              onUpdateCategory={handleUpdateCategory}
              isUpdating={updateFeaturePriority.isPending}
            />
          )}

          {activeTab === 'rice' && (
            <RiceScoringView
              features={features}
              onUpdateFeatureScore={handleUpdateRiceScore}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'ice' && (
            <IceScoringView
              features={features}
              onUpdateFeatureScore={handleUpdateIceScore}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'dependencies' && (
            <FeatureDependencyGraph
              features={features}
              onFeatureClick={setSelectedFeature}
            />
          )}

          {activeTab === 'timeline' && (
            <FeatureTimeline features={features} onFeatureClick={setSelectedFeature} />
          )}

          {activeTab === 'explorer' && (
            <FeatureExplorer features={features} onFeatureClick={setSelectedFeature} />
          )}
        </div>

        {/* Feature Detail Drawer */}
        <FeatureDrawer
          feature={selectedFeature as any}
          onClose={() => setSelectedFeature(null)}
        />
      </div>
    </div>
  );
}
