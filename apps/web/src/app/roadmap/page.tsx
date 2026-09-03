'use client';

import React from 'react';
import Link from 'next/link';
import {
  Map,
  ArrowRight,
  Sparkles,
  Calendar,
  Layers,
  Zap,
  Flag,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export default function GlobalRoadmapsPage() {
  const activeRoadmaps = [
    {
      id: 'default-project-id',
      project_name: 'Enterprise AI Workflow Platform',
      health_score: 92,
      quarters: 4,
      sprints: 6,
      milestones: 5,
      active_phase: 'Q2 2026 Core MVP Execution',
      velocity: '26.5 pts/sprint',
    },
    {
      id: 'default-project-id',
      project_name: 'B2B Procurement Intelligence',
      health_score: 88,
      quarters: 4,
      sprints: 5,
      milestones: 4,
      active_phase: 'Q1 2026 Foundation & Auth',
      velocity: '24.0 pts/sprint',
    },
    {
      id: 'default-project-id',
      project_name: 'FinTech Payment Orchestrator',
      health_score: 85,
      quarters: 4,
      sprints: 6,
      milestones: 5,
      active_phase: 'Q3 2026 Scale & Integrations',
      velocity: '28.2 pts/sprint',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                Strategic Roadmap Management Center
              </h1>
              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                Linear Grade
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Multi-quarter delivery plans, sprint backlogs, milestone trackers, and release plans across all projects.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeRoadmaps.map((rm, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                    Roadmap V3.0
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Health: {rm.health_score}%
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {rm.project_name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 font-medium">{rm.active_phase}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Velocity</span>
                    <span className="font-bold text-slate-900">{rm.velocity}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Scope</span>
                    <span className="font-bold text-slate-900">{rm.quarters} Quarters</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{rm.milestones} Milestones</span>
                <Link
                  href={`/dashboard/projects/${rm.id}/roadmap`}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Open Roadmap <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
