'use client';

import React from 'react';
import { AgentNodeData } from '@/features/workflows/types';
import {
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Sparkles,
  Activity,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface AgentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  node: AgentNodeData | null;
}

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  isOpen,
  onClose,
  node,
}) => {
  if (!isOpen || !node) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Agent Telemetry Inspector
            </span>
            <h3 className="text-base font-black text-slate-900">{node.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Execution Metadata */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span>
            <span className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Completed
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Execution Duration</span>
            <span className="font-bold font-mono text-slate-900 mt-0.5 block">{node.duration_seconds}s</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Pipeline Step</span>
            <span className="font-bold text-slate-700 mt-0.5 block">Step #{node.step_order} of 9</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Completed At</span>
            <span className="font-bold text-slate-700 mt-0.5 block">
              {node.completed_at ? new Date(node.completed_at).toLocaleTimeString() : 'Recent'}
            </span>
          </div>
        </div>

        {/* Agent Reasoning Summary */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Agent Reasoning Summary</span>
          </div>
          <p className="text-xs text-slate-600 bg-indigo-50/40 border border-indigo-100 rounded-xl p-3.5 leading-relaxed">
            {node.summary || 'Generated canonical artifacts and passed state payload to downstream graph nodes.'}
          </p>
        </div>

        {/* Structured Output Previews */}
        {node.output && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Structured Output Payload</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-1.5">
              {Object.entries(node.output).map(([key, val]) => (
                <div key={key} className="flex items-start justify-between gap-2 border-b border-slate-800 pb-1">
                  <span className="text-indigo-300">{key}:</span>
                  <span className="text-emerald-400 text-right font-semibold">
                    {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Execution Input Parameters */}
        {node.input && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <FileCode className="w-3.5 h-3.5 text-slate-500" />
              <span>Input Parameters</span>
            </div>
            <pre className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-mono text-slate-700 overflow-x-auto">
              {JSON.stringify(node.input, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors shadow-xs"
        >
          Close Inspector
        </button>
      </div>
    </div>
  );
};
