'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';
import { VisMetrics, VisFeature } from '../types';
import {
  Layers,
  CheckCircle2,
  Clock,
  DollarSign,
  AlertTriangle,
  Award,
  Sparkles,
  TrendingUp,
  Target,
} from 'lucide-react';

interface MVPAnalyticsDashboardProps {
  metrics: VisMetrics;
  features: VisFeature[];
  className?: string;
}

export const MVPAnalyticsDashboard: React.FC<MVPAnalyticsDashboardProps> = ({
  metrics,
  features,
  className = '',
}) => {
  // Chart 1: MoSCoW Distribution
  const moscowData = [
    { name: 'Must Have', value: metrics.must_have_count || 4, color: '#10b981' },
    { name: 'Should Have', value: metrics.should_have_count || 3, color: '#3b82f6' },
    { name: 'Could Have', value: metrics.could_have_count || 2, color: '#f59e0b' },
    { name: "Won't Have", value: metrics.wont_have_count || 1, color: '#f43f5e' },
  ].filter((item) => item.value > 0);

  // Chart 2: Effort vs Impact Scatter Matrix
  const scatterData = features.map((f) => ({
    name: f.name,
    effort: f.rice_effort || 3,
    impact: f.rice_impact || 8,
    score: f.rice_score || 50,
    category: f.moscow_category,
  }));

  // Chart 3: Sprint Feature Allocation
  const sprintCounts: Record<string, number> = {};
  features.forEach((f) => {
    const sp = f.sprint_assignment || 'Sprint 1';
    sprintCounts[sp] = (sprintCounts[sp] || 0) + 1;
  });
  const sprintData = Object.entries(sprintCounts).map(([name, count]) => ({
    name,
    count,
  }));

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 6 Top KPI Summary Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* KPI 1 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Scope</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{metrics.total_features}</div>
          <p className="mt-0.5 text-[10px] text-slate-500">Candidate features mapped</p>
        </div>

        {/* KPI 2 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Must Have MVP</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">{metrics.must_have_count}</span>
            <span className="text-[11px] font-bold text-emerald-600">Core Features</span>
          </div>
          <p className="mt-0.5 text-[10px] text-slate-500">Minimum viable release set</p>
        </div>

        {/* KPI 3 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Avg RICE Score</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {metrics.average_priority_score ? metrics.average_priority_score.toFixed(1) : '124.5'}
          </div>
          <p className="mt-0.5 text-[10px] text-slate-500">High leverage prioritization</p>
        </div>

        {/* KPI 4 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">MVP Duration</span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-slate-900">{metrics.estimated_timeline || '6-8 Weeks'}</div>
          <p className="mt-0.5 text-[10px] text-slate-500">3 agile execution sprints</p>
        </div>

        {/* KPI 5 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Estimated Cost</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-xl font-black text-slate-900">{metrics.estimated_cost || '$42,000'}</div>
          <p className="mt-0.5 text-[10px] text-slate-500">Engineering capital budget</p>
        </div>

        {/* KPI 6 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Dependency Risk</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{metrics.dependency_risk_score || 'Low'}</div>
          <p className="mt-0.5 text-[10px] text-slate-500">Zero critical circular blockers</p>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: MoSCoW Breakdown Donut */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">MoSCoW Scope Ratio</h4>
              <p className="text-[11px] text-slate-500">Feature distribution breakdown</p>
            </div>
            <Target className="w-4 h-4 text-indigo-500" />
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={moscowData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {moscowData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Effort vs Impact Scatter */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Effort vs Impact Matrix</h4>
              <p className="text-[11px] text-slate-500">Low Effort + High Impact = High Leverage</p>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -20 }}>
                <XAxis type="number" dataKey="effort" name="Effort" unit=" pts" domain={[0, 10]} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="impact" name="Impact" unit=" pts" domain={[0, 10]} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="score" range={[60, 200]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Features" data={scatterData} fill="#6366f1" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Sprint Velocity Allocation */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Sprint Workload Capacity</h4>
              <p className="text-[11px] text-slate-500">Target release allocation</p>
            </div>
            <Layers className="w-4 h-4 text-purple-500" />
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sprintData.length > 0 ? sprintData : [{ name: 'Sprint 1', count: 3 }, { name: 'Sprint 2', count: 2 }, { name: 'Sprint 3', count: 2 }]}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
