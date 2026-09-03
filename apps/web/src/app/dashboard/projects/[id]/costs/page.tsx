'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  useCostData,
  useUpdateCost,
  useGenerateCost,
} from '@/features/costs/api';
import { useCostStore, CostTab } from '@/stores/cost-store';

// 9 Modular Cost Views
import { CostOverviewDashboard } from '@/components/costs/CostOverviewDashboard';
import { CostBreakdownCards } from '@/components/costs/CostBreakdownCards';
import { ScenarioComparisonEngine } from '@/components/costs/ScenarioComparisonEngine';
import { TeamSizePlanning } from '@/components/costs/TeamSizePlanning';
import { CostTimelineForecast } from '@/components/costs/CostTimelineForecast';
import { CostDriversAnalysis } from '@/components/costs/CostDriversAnalysis';
import { CostRecommendationsPanel } from '@/components/costs/CostRecommendationsPanel';
import { CostTrendForecasting } from '@/components/costs/CostTrendForecasting';
import { CostExportCenter } from '@/components/costs/CostExportCenter';

import {
  ArrowLeft,
  Loader2,
  Sparkles,
  LayoutDashboard,
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  Flame,
  Lightbulb,
  Activity,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MasterCostsPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: costData, isLoading, error } = useCostData(projectId);
  const updateCost = useUpdateCost(projectId);
  const generateCost = useGenerateCost(projectId);

  const {
    activeTab,
    setActiveTab,
    selectedScenarioId,
    setSelectedScenarioId,
  } = useCostStore();

  const handleRegenerate = async () => {
    try {
      await generateCost.mutateAsync();
      toast.success('Financial estimates recalculated with latest scope parameters!');
    } catch {
      toast.error('Failed to recalculate cost estimations.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Calculating Financial Projections & Costs...</p>
      </div>
    );
  }

  if (error || !costData) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-8 text-center space-y-3">
          <h3 className="text-base font-bold">Error Loading Financial Projections</h3>
          <p className="text-xs text-rose-600">Could not retrieve cost estimation data for this project.</p>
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

  const tabs: { id: CostTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'overview', label: 'Executive Summary', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'breakdown', label: 'Cost Breakdown', icon: <DollarSign className="w-3.5 h-3.5" />, badge: '4 Categories' },
    { id: 'scenarios', label: 'Scenario Matrix', icon: <TrendingUp className="w-3.5 h-3.5" />, badge: '3 Models' },
    { id: 'team', label: 'Team Planning', icon: <Users className="w-3.5 h-3.5" />, badge: `${costData.team_size} Engineers` },
    { id: 'timeline', label: 'Timeline & Milestones', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'drivers', label: 'Cost Drivers', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'recommendations', label: 'AI Recommendations', icon: <Lightbulb className="w-3.5 h-3.5" /> },
    { id: 'trends', label: '12-Month Projections', icon: <Activity className="w-3.5 h-3.5" /> },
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
                Financial Projections & Cost Estimation
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                100% Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Development budgets, cloud OPEX modeling, team headcount allocation, and scenario comparisons.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRegenerate}
              disabled={generateCost.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${generateCost.isPending ? 'animate-spin' : ''}`} />
              {generateCost.isPending ? 'Recalculating...' : 'Recalculate Budget AI'}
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
                    activeTab === tab.id ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-300 text-slate-700'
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
            <CostOverviewDashboard
              costData={costData}
              onNavigateTab={(t: any) => setActiveTab(t)}
            />
          )}

          {activeTab === 'breakdown' && <CostBreakdownCards costData={costData} />}

          {activeTab === 'scenarios' && (
            <ScenarioComparisonEngine
              scenarios={costData.scenarios || []}
              selectedScenarioId={selectedScenarioId}
              onSelectScenario={setSelectedScenarioId}
            />
          )}

          {activeTab === 'team' && (
            <TeamSizePlanning roles={costData.team_planning?.roles || []} />
          )}

          {activeTab === 'timeline' && (
            <CostTimelineForecast phases={costData.timeline_phases || []} />
          )}

          {activeTab === 'drivers' && (
            <CostDriversAnalysis drivers={costData.cost_drivers || []} />
          )}

          {activeTab === 'recommendations' && (
            <CostRecommendationsPanel recommendations={costData.ai_recommendations || []} />
          )}

          {activeTab === 'trends' && (
            <CostTrendForecasting trends={costData.trends || []} />
          )}

          {activeTab === 'export' && (
            <CostExportCenter projectId={projectId} costData={costData} />
          )}
        </div>
      </div>
    </div>
  );
}
