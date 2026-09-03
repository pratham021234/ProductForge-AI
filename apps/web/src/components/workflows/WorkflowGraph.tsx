'use client';

import React from 'react';
import { AgentNodeData } from '@/features/workflows/types';
import { WorkflowNode } from './WorkflowNode';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useWorkflowStore } from '@/stores/workflow-store';

interface WorkflowGraphProps {
  nodes: AgentNodeData[];
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
}

export const WorkflowGraph: React.FC<WorkflowGraphProps> = ({
  nodes,
  selectedAgentId,
  onSelectAgent,
}) => {
  const { zoomLevel, setZoomLevel } = useWorkflowStore();

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.1, 1.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.1, 0.7));
  const handleResetZoom = () => setZoomLevel(1.0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 shadow-xs relative overflow-hidden min-h-[480px] flex flex-col justify-between">
      {/* Zoom / Viewport Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-xs p-1.5 rounded-xl border border-slate-200 shadow-xs">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <span className="text-[10px] font-mono font-bold text-slate-600 px-1">
          {Math.round(zoomLevel * 100)}%
        </span>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleResetZoom}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Reset Zoom"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* DAG Flow Canvas */}
      <div
        className="flex-1 overflow-x-auto py-8 transition-transform duration-200 origin-top-left"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <div className="flex items-center gap-4 min-w-max px-4">
          {nodes.map((node, index) => (
            <React.Fragment key={node.id}>
              <WorkflowNode
                node={node}
                isSelected={selectedAgentId === node.id}
                onSelect={onSelectAgent}
              />

              {index < nodes.length - 1 && (
                <div className="flex flex-col items-center justify-center shrink-0 text-slate-300">
                  <div className="w-6 h-0.5 bg-slate-200 rounded-full" />
                  <ArrowRight className="w-4 h-4 text-indigo-400 -ml-1 my-0.5" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Canvas Footer Legend */}
      <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Completed Node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> Active Node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-300" /> Queued Node
          </span>
        </div>

        <span className="text-[10px] text-slate-400 font-medium">
          Click any agent node to inspect execution inputs, outputs & reasoning
        </span>
      </div>
    </div>
  );
};
