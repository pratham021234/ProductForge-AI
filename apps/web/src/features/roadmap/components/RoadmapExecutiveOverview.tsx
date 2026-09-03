'use client';

import React from 'react';
import { RoadmapData } from '../types';
import {
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Zap,
  Target,
  Flag,
  Sparkles,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface RoadmapExecutiveOverviewProps {
  roadmap: RoadmapData;
  onNavigateTab?: (tab: string) => void;
  className?: string;
}

export const RoadmapExecutiveOverview: React.FC<RoadmapExecutiveOverviewProps> = ({
  roadmap,
  onNavigateTab,
  className = '',
}) => {
  const { metrics, active_phase, roadmap_health_score, quarters, milestones, sprints, releases } = roadmap;

  const activeSprint = sprints.find((s) => s.status === 'Active') || sprints[0];
  const upcomingMilestones = milestones.filter((m) => m.status !== 'Completed');

  const totalFeatures = metrics.total_features || 1;
  const completedPct = Math.round((metrics.completed_features / totalFeatures) * 100);
  const inProgressPct = Math.round((metrics.in_progress_features / totalFeatures) * 100);
  const plannedPct = Math.round((metrics.planned_features / totalFeatures) * 100);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Top Banner — Executive Health & Phase */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Strategic Execution Roadmap
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {active_phase || 'Q2 2026 Core MVP Execution'}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
              Autonomous roadmap synthesized from validated problem hypotheses, competitor market gaps, and RICE feature prioritization.
            </p>
          </div>

          {/* Health Score Gauge */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/30 border-4 border-emerald-400 text-white font-black text-xl shadow-inner">
              {roadmap_health_score}%
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                Roadmap Health Score
              </span>
              <span className="text-sm font-extrabold text-white">On Track / High Confidence</span>
              <span className="text-[11px] text-emerald-300 block mt-0.5">0 critical blockers</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Feature Progress Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Feature Delivery</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{metrics.completed_features}</span>
            <span className="text-xs text-slate-500 font-semibold">of {metrics.total_features} features shipped</span>
          </div>

          {/* Multi-segment Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 flex overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${completedPct}%` }} title={`Completed: ${completedPct}%`} />
            <div className="bg-blue-500 h-full" style={{ width: `${inProgressPct}%` }} title={`In Progress: ${inProgressPct}%`} />
            <div className="bg-slate-300 h-full" style={{ width: `${plannedPct}%` }} title={`Planned: ${plannedPct}%`} />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> {metrics.completed_features} Done</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> {metrics.in_progress_features} In Prog</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400" /> {metrics.planned_features} Plan</span>
          </div>
        </div>

        {/* Card 2: Sprint Execution Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Sprint</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>

          <div>
            <span className="text-lg font-bold text-slate-900 block">{activeSprint?.name || 'Sprint 2'}</span>
            <span className="text-xs text-emerald-600 font-semibold">{activeSprint?.focus}</span>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Velocity:</span>
            <span className="font-bold text-slate-800">{activeSprint?.velocity || 28} pts/sprint</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Completion Rate:</span>
            <span className="font-bold text-emerald-600">{activeSprint?.completion_rate || 72}%</span>
          </div>
        </div>

        {/* Card 3: Key Milestone Tracking */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Milestone Targets</span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <Flag className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{metrics.completed_milestones}</span>
            <span className="text-xs text-slate-500 font-semibold">of {milestones.length} milestones reached</span>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Next Milestone</span>
            <p className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">
              {upcomingMilestones[0]?.title || 'Private Beta Launch'}
            </p>
            <span className="text-[11px] text-indigo-600 font-semibold">Due {upcomingMilestones[0]?.due_date}</span>
          </div>
        </div>

        {/* Card 4: Release Readiness */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Release Readiness</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-indigo-600">{metrics.release_readiness}%</span>
            <span className="text-xs text-slate-500 font-semibold">Release 1.0 (MVP)</span>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Releases Planned:</span>
            <span className="font-bold text-slate-800">{releases.length} Releases</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Target GA Date:</span>
            <span className="font-bold text-indigo-600">Q4 2026</span>
          </div>
        </div>
      </div>

      {/* Strategic AI Takeaways & Recommendations */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 space-y-3">
        <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Strategic AI Roadmap Recommendations</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="p-3.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs space-y-1">
            <span className="font-bold text-slate-900 block">1. Prioritize Sprint 2 Deliverables</span>
            <p className="text-slate-600 leading-relaxed">
              Complete Idea Validation and Competitor Gap Radar to unblock customer journey mapping in Q2.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs space-y-1">
            <span className="font-bold text-slate-900 block">2. Protect Q3 Capacity Allocation</span>
            <p className="text-slate-600 leading-relaxed">
              Reserve 25% of engineering velocity for feedback loops from the upcoming Private Beta launch.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs space-y-1">
            <span className="font-bold text-slate-900 block">3. De-risk Enterprise Blueprinting</span>
            <p className="text-slate-600 leading-relaxed">
              Begin AWS architecture topology definitions early in Sprint 4 to accelerate Q4 SOC2 compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
