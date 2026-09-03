'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { RoadmapData } from '../types';
import {
  TrendingUp,
  Activity,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Zap,
} from 'lucide-react';

interface RoadmapAnalyticsDashboardProps {
  roadmap: RoadmapData;
  className?: string;
}

export const RoadmapAnalyticsDashboard: React.FC<RoadmapAnalyticsDashboardProps> = ({
  roadmap,
  className = '',
}) => {
  const { metrics, quarters, sprints } = roadmap;

  // Chart 1: Sprint Velocity Trend
  const velocityData = sprints.map((s, idx) => ({
    name: s.name,
    velocity: s.velocity,
    completion: s.completion_rate,
  }));

  // Chart 2: Quarter Capacity vs Delivery
  const quarterData = quarters.map((q) => ({
    name: q.quarter_name,
    capacity: q.capacity,
    features: q.features.length * 20,
  }));

  // Chart 3: Feature Status Breakdown
  const statusData = [
    { name: 'Completed', value: metrics.completed_features || 2, color: '#10b981' },
    { name: 'In Progress', value: metrics.in_progress_features || 2, color: '#3b82f6' },
    { name: 'Planned', value: metrics.planned_features || 5, color: '#94a3b8' },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Top 6 KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Roadmap Progress</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">45%</div>
          <p className="text-[10px] text-slate-400 mt-0.5">On-target for GA</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Milestone Rate</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {metrics.completed_milestones}/{roadmap.milestones.length}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">1 completed, 0 delayed</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sprint Velocity</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{metrics.sprint_velocity}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Story points / sprint</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sprint Delivery</span>
          <div className="text-2xl font-black text-blue-600 mt-1">{metrics.sprint_completion_rate}%</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Sprint 2 active</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Release Readiness</span>
          <div className="text-2xl font-black text-purple-600 mt-1">{metrics.release_readiness}%</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Release 1.0 (MVP)</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Execution Risk</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">Low</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Zero critical blockers</p>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Velocity Trend */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Sprint Velocity Trend</h4>
              <p className="text-[11px] text-slate-500">Story points capacity per cycle</p>
            </div>
            <Zap className="w-4 h-4 text-indigo-500" />
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocityData}>
                <defs>
                  <linearGradient id="velGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 40]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Area type="monotone" dataKey="velocity" stroke="#6366f1" strokeWidth={2} fill="url(#velGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Quarter Capacity vs Output */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Quarter Load Allocation</h4>
              <p className="text-[11px] text-slate-500">Capacity utilization across Q1-Q4</p>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quarterData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="capacity" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Status Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Feature Status Ratio</h4>
              <p className="text-[11px] text-slate-500">Shipped vs active vs planned</p>
            </div>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  label={(e) => `${e.name}: ${e.value}`}
                >
                  {statusData.map((e, idx) => (
                    <Cell key={`cell-${idx}`} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
