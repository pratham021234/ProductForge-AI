'use client';

import React from 'react';
import { AgentNodeData } from '@/features/workflows/types';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Search,
  Users,
  Target,
  Milestone,
  Server,
  DollarSign,
  TrendingUp,
  FileText,
  Zap,
} from 'lucide-react';

interface WorkflowNodeProps {
  node: AgentNodeData;
  isSelected: boolean;
  onSelect: (nodeId: string) => void;
}

export const WorkflowNode: React.FC<WorkflowNodeProps> = ({
  node,
  isSelected,
  onSelect,
}) => {
  const getAgentIcon = (id: string) => {
    switch (id) {
      case 'validation_agent':
        return ShieldCheck;
      case 'competitor_agent':
        return Search;
      case 'persona_agent':
        return Users;
      case 'pm_agent':
        return Target;
      case 'roadmap_agent':
        return Milestone;
      case 'architect_agent':
        return Server;
      case 'cost_agent':
        return DollarSign;
      case 'ml_agent':
        return TrendingUp;
      case 'report_agent':
        return FileText;
      default:
        return Zap;
    }
  };

  const Icon = getAgentIcon(node.id);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
          </span>
        );
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200 animate-pulse">
            <PlayCircle className="w-3 h-3 text-indigo-600" /> Running
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
            <AlertCircle className="w-3 h-3 text-rose-600" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3" /> Queued
          </span>
        );
    }
  };

  return (
    <div
      onClick={() => onSelect(node.id)}
      className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-xs hover:shadow-md transition-all space-y-3 relative group w-64 shrink-0 ${
        isSelected
          ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md bg-indigo-50/10'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-indigo-600 group-hover:bg-indigo-50 transition-colors">
            <Icon className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Node #{node.step_order}
          </span>
        </div>
        {getStatusBadge(node.status)}
      </div>

      <div>
        <h4 className="text-xs font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
          {node.name}
        </h4>
        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{node.role}</p>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-400 font-medium">Duration</span>
        <span className="font-mono font-bold text-slate-700">{node.duration_seconds}s</span>
      </div>
    </div>
  );
};
