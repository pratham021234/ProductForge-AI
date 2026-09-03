'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapFeature } from '../types';
import {
  GripVertical,
  Zap,
  CheckCircle2,
  Clock,
  Layers,
  Flame,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';

interface SprintPlanningBoardProps {
  roadmap: RoadmapData;
  onUpdateRoadmap?: (updated: Partial<RoadmapData>) => Promise<void>;
  onFeatureClick?: (f: RoadmapFeature) => void;
}

const SPRINT_COLUMNS = [
  { id: 'Backlog', title: 'Product Backlog', color: 'slate' },
  { id: 'Sprint 1', title: 'Sprint 1 (Foundations)', color: 'blue' },
  { id: 'Sprint 2', title: 'Sprint 2 (Validation)', color: 'indigo' },
  { id: 'Sprint 3', title: 'Sprint 3 (Prioritization)', color: 'purple' },
  { id: 'Done', title: 'Done / Shipped', color: 'emerald' },
];

export const SprintPlanningBoard: React.FC<SprintPlanningBoardProps> = ({
  roadmap,
  onUpdateRoadmap,
  onFeatureClick,
}) => {
  const [draggedFeatureId, setDraggedFeatureId] = useState<string | null>(null);

  // Extract all features across quarters
  const allFeatures: RoadmapFeature[] = [];
  roadmap.quarters.forEach((q) => {
    q.features.forEach((f) => allFeatures.push(f));
  });

  const getFeaturesForColumn = (colId: string) => {
    if (colId === 'Done') {
      return allFeatures.filter((f) => f.status === 'Completed');
    }
    if (colId === 'Backlog') {
      return allFeatures.filter((f) => !f.sprint || f.sprint === 'Backlog');
    }
    return allFeatures.filter((f) => f.sprint === colId && f.status !== 'Completed');
  };

  const handleDragStart = (e: React.DragEvent, featureId: string) => {
    e.dataTransfer.setData('text/plain', featureId);
    setDraggedFeatureId(featureId);
  };

  const handleDrop = async (e: React.DragEvent, targetColId: string) => {
    e.preventDefault();
    const featureId = e.dataTransfer.getData('text/plain') || draggedFeatureId;
    if (!featureId || !onUpdateRoadmap) return;

    const newQuarters = roadmap.quarters.map((q) => ({
      ...q,
      features: q.features.map((f) => {
        if (f.id === featureId) {
          if (targetColId === 'Done') {
            return { ...f, status: 'Completed' as const, progress: 100 };
          }
          return {
            ...f,
            sprint: targetColId === 'Backlog' ? undefined : targetColId,
            status: targetColId === 'Backlog' ? ('Planned' as const) : ('In Progress' as const),
          };
        }
        return f;
      }),
    }));

    await onUpdateRoadmap({ quarters: newQuarters });
    toast.success(`Moved feature to ${targetColId}`);
    setDraggedFeatureId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Sprint Header Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target Velocity</span>
            <div className="text-xl font-black text-slate-900 mt-0.5">26.5 pts / sprint</div>
          </div>
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sprint Completion</span>
            <div className="text-xl font-black text-emerald-600 mt-0.5">86% On-Schedule</div>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sprint Burn Rate</span>
            <div className="text-xl font-black text-purple-600 mt-0.5">Optimal / Low Risk</div>
          </div>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Flame className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 5 Sprint Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {SPRINT_COLUMNS.map((col) => {
          const colFeatures = getFeaturesForColumn(col.id);
          const colEffort = colFeatures.reduce((acc, f) => acc + f.effort, 0);

          return (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.id)}
              className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 min-h-[520px] shadow-xs"
            >
              {/* Column Header */}
              <div className="mb-3 pb-2.5 border-b border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{col.title}</h4>
                  <span className="text-[10px] font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                    {colFeatures.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                  <span>Total Effort:</span>
                  <span className="font-bold text-slate-700">{colEffort} pts</span>
                </div>
              </div>

              {/* Cards Container */}
              <div className="flex-1 space-y-2.5 overflow-y-auto">
                {colFeatures.map((f) => (
                  <div
                    key={f.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, f.id)}
                    onClick={() => onFeatureClick && onFeatureClick(f)}
                    className="group rounded-xl border border-slate-200/90 bg-white p-3 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-grab active:cursor-grabbing space-y-2"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-2 transition-colors">
                        {f.name}
                      </span>
                      <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 shrink-0" />
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-[10px]">
                      <span className="font-bold text-slate-500">{f.effort} pts</span>
                      <span
                        className={`font-bold ${
                          f.status === 'Completed'
                            ? 'text-emerald-600'
                            : f.status === 'In Progress'
                            ? 'text-blue-600'
                            : 'text-slate-500'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>
                  </div>
                ))}

                {colFeatures.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-32 rounded-xl border border-dashed border-slate-200 bg-white/40 text-center p-2">
                    <p className="text-[11px] font-semibold text-slate-400">Empty Column</p>
                    <p className="text-[10px] text-slate-400">Drop cards here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
