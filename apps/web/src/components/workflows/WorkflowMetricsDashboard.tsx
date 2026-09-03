'use client';

import React from 'react';
import { ExecutionMetrics, AgentNodeData } from '@/features/workflows/types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  Clock,
  Zap,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BarChart3,
} from 'lucide-react';

interface WorkflowMetricsDashboardProps {
  metrics: ExecutionMetrics;
  nodes: AgentNodeData[];
}

export const WorkflowMetricsDashboard: React.FC<WorkflowMetricsDashboardProps> = ({
  metrics,
  nodes,
}) => {
  const chartData = nodes.map((n) => ({
    name: n.name.replace(' Agent', '').replace(' Aggregator', ''),
    duration: n.duration_seconds,
  }));

  return (
    <div className="space-y-6">
      {/* 5 KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Duration</span>
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="text-xl font-black text-slate-900 font-mono">
            {metrics.total_duration_seconds.toFixed(1)}s
          </div>
          <p className="text-[10px] text-slate-400">End-to-end execution</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Agent Speed</span>
            <Zap className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-black text-slate-900 font-mono">
            {metrics.average_agent_duration_seconds.toFixed(2)}s
          </div>
          <p className="text-[10px] text-slate-400">Per graph node</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Success Rate</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-black text-emerald-600 font-mono">
            {metrics.success_rate_percentage.toFixed(0)}%
          </div>
          <p className="text-[10px] text-slate-400">Zero pipeline halts</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Failed Agents</span>
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-black text-slate-900 font-mono">{metrics.failed_agents}</div>
          <p className="text-[10px] text-slate-400">Errors recorded</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Runs</span>
            <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="text-xl font-black text-slate-900 font-mono">{metrics.total_workflow_runs}</div>
          <p className="text-[10px] text-slate-400">All recorded executions</p>
        </div>
      </div>

      {/* Recharts Duration Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Agent Execution Latency Breakdown
            </h4>
            <p className="text-[11px] text-slate-500">Latency per autonomous sub-agent (seconds)</p>
          </div>
          <BarChart3 className="w-4 h-4 text-indigo-600" />
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="duration" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
