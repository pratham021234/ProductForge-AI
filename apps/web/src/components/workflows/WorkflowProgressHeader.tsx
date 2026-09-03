'use client';

import React from 'react';
import {
  Sparkles,
  Play,
  CheckCircle2,
  Clock,
  Zap,
  Activity,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { AgentExecutionStatus } from '@/features/workflows/types';

interface WorkflowProgressHeaderProps {
  progress: number;
  completedCount: number;
  totalCount: number;
  status: string;
  totalDuration: number;
  isExecuting?: boolean;
  onRunWorkflow: () => void;
}

export const WorkflowProgressHeader: React.FC<WorkflowProgressHeaderProps> = ({
  progress,
  completedCount,
  totalCount,
  status,
  totalDuration,
  isExecuting = false,
  onRunWorkflow,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">LangGraph Autonomous Multi-Agent Pipeline</h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                {status || 'Completed'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live deterministic orchestration across 9 specialized product, market, architecture, and cost agents.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Execution Time
            </span>
            <span className="text-sm font-black text-slate-900 font-mono">
              {totalDuration.toFixed(1)}s
            </span>
          </div>

          <button
            onClick={onRunWorkflow}
            disabled={isExecuting}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isExecuting ? 'animate-spin' : ''}`} />
            <span>{isExecuting ? 'Running Pipeline...' : 'Trigger Workflow'}</span>
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            Overall Workflow Progress
          </span>
          <span className="font-black text-indigo-600 font-mono">
            {completedCount} / {totalCount} Agents Complete ({progress}%)
          </span>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/60">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
