'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapFeature, RoadmapQuarter } from '../types';
import {
  GripVertical,
  Plus,
  Sparkles,
  TrendingUp,
  Target,
  Clock,
  Layers,
  ArrowRight,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';

interface QuarterlyPlanningWorkspaceProps {
  roadmap: RoadmapData;
  onUpdateRoadmap?: (updated: Partial<RoadmapData>) => Promise<void>;
  onFeatureClick?: (f: RoadmapFeature) => void;
}

export const QuarterlyPlanningWorkspace: React.FC<QuarterlyPlanningWorkspaceProps> = ({
  roadmap,
  onUpdateRoadmap,
  onFeatureClick,
}) => {
  const [draggedFeatureId, setDraggedFeatureId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDragStart = (e: React.DragEvent, featureId: string) => {
    e.dataTransfer.setData('text/plain', featureId);
    setDraggedFeatureId(featureId);
  };

  const handleDrop = async (e: React.DragEvent, targetQuarterName: string) => {
    e.preventDefault();
    const featureId = e.dataTransfer.getData('text/plain') || draggedFeatureId;
    if (!featureId || !onUpdateRoadmap) return;

    let movedFeature: RoadmapFeature | null = null;
    const updatedQuarters = roadmap.quarters.map((q) => {
      const remaining = q.features.filter((f) => {
        if (f.id === featureId) {
          movedFeature = f;
          return false;
        }
        return true;
      });
      return { ...q, features: remaining };
    });

    if (movedFeature) {
      const targetQuarter = updatedQuarters.find((q) => q.quarter_name === targetQuarterName);
      if (targetQuarter) {
        targetQuarter.features.push(movedFeature);
        await onUpdateRoadmap({ quarters: updatedQuarters });
        toast.success(`Allocated to ${targetQuarterName}`);
      }
    }
    setDraggedFeatureId(null);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-slate-900">Productboard Quarterly Planning Canvas</h3>
          <p className="text-xs text-slate-500">
            Balance capacity loads across quarters and align strategic epics to company objectives.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 4 Quarterly Planner Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {roadmap.quarters.map((quarter) => {
          const totalEffort = quarter.features.reduce((acc, f) => acc + f.effort, 0);
          const filteredFeatures = quarter.features.filter((f) =>
            f.name.toLowerCase().includes(searchQuery.toLowerCase())
          );

          const getCapacityColor = (cap: number) => {
            if (cap > 85) return 'bg-amber-500';
            if (cap > 50) return 'bg-emerald-500';
            return 'bg-blue-500';
          };

          return (
            <div
              key={quarter.quarter_name}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, quarter.quarter_name)}
              className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-4 min-h-[560px] shadow-xs"
            >
              {/* Column Top Card */}
              <div className="mb-4 pb-3 border-b border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-slate-900">{quarter.quarter_name}</span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs">
                    {quarter.features.length} items
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium line-clamp-1">{quarter.theme}</p>

                {/* Capacity Progress Strip */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>Capacity: {quarter.capacity}%</span>
                    <span>{totalEffort} pts total</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getCapacityColor(
                        quarter.capacity
                      )}`}
                      style={{ width: `${quarter.capacity}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Feature Cards Container */}
              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {filteredFeatures.map((feature) => (
                  <div
                    key={feature.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, feature.id)}
                    onClick={() => onFeatureClick && onFeatureClick(feature)}
                    className="group rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-grab active:cursor-grabbing space-y-2"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-2 transition-colors">
                        {feature.name}
                      </h4>
                      <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 shrink-0" />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                      <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                        Impact: {feature.impact}/10
                      </span>
                      <span className="font-semibold text-slate-500">Effort: {feature.effort} pts</span>
                    </div>
                  </div>
                ))}

                {filteredFeatures.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-40 rounded-xl border border-dashed border-slate-200 bg-white/40 text-center p-3">
                    <p className="text-xs font-semibold text-slate-400">Empty Quarter</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Drop a feature card here</p>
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
