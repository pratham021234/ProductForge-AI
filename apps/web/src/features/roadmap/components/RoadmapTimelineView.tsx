'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapQuarter, RoadmapFeature } from '../types';
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Layers,
  Flag,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  GitBranch,
} from 'lucide-react';
import { toast } from 'sonner';

interface RoadmapTimelineViewProps {
  roadmap: RoadmapData;
  onUpdateRoadmap?: (updated: Partial<RoadmapData>) => Promise<void>;
  onFeatureClick?: (f: RoadmapFeature) => void;
}

export const RoadmapTimelineView: React.FC<RoadmapTimelineViewProps> = ({
  roadmap,
  onUpdateRoadmap,
  onFeatureClick,
}) => {
  const [collapsedQuarters, setCollapsedQuarters] = useState<Record<string, boolean>>({});
  const [draggedFeatureId, setDraggedFeatureId] = useState<string | null>(null);

  const toggleQuarter = (name: string) => {
    setCollapsedQuarters((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Active':
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Delayed':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleDragStart = (e: React.DragEvent, featureId: string) => {
    e.dataTransfer.setData('text/plain', featureId);
    setDraggedFeatureId(featureId);
  };

  const handleDrop = async (e: React.DragEvent, targetQuarterName: string) => {
    e.preventDefault();
    const featureId = e.dataTransfer.getData('text/plain') || draggedFeatureId;
    if (!featureId || !onUpdateRoadmap) return;

    // Find the feature and move it to target quarter
    let foundFeature: RoadmapFeature | null = null;
    const newQuarters = roadmap.quarters.map((q) => {
      const remainingFeatures = q.features.filter((f) => {
        if (f.id === featureId) {
          foundFeature = f;
          return false;
        }
        return true;
      });
      return { ...q, features: remainingFeatures };
    });

    if (foundFeature) {
      const targetQuarter = newQuarters.find((q) => q.quarter_name === targetQuarterName);
      if (targetQuarter) {
        targetQuarter.features.push(foundFeature);
        await onUpdateRoadmap({ quarters: newQuarters });
        toast.success(`Moved feature to ${targetQuarterName}`);
      }
    }
    setDraggedFeatureId(null);
  };

  return (
    <div className="space-y-6">
      {/* Timeline Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Multi-Quarter Execution Roadmap</h3>
          <p className="text-xs text-slate-500">
            Expand quarters, track delivery status, or drag features between quarters to reschedule.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span>FY 2026 Strategy</span>
        </div>
      </div>

      {/* Quarters Timeline Vertical Stack */}
      <div className="space-y-4">
        {roadmap.quarters.map((quarter, qIdx) => {
          const isCollapsed = collapsedQuarters[quarter.quarter_name];
          const totalEffort = quarter.features.reduce((acc, f) => acc + f.effort, 0);

          return (
            <div
              key={quarter.quarter_name}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, quarter.quarter_name)}
              className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all"
            >
              {/* Quarter Header Bar */}
              <div
                onClick={() => toggleQuarter(quarter.quarter_name)}
                className="flex items-center justify-between p-4 bg-slate-50/80 hover:bg-slate-100/80 cursor-pointer transition-colors border-b border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <button className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                    {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-slate-900">{quarter.quarter_name}</span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                          quarter.status
                        )}`}
                      >
                        {quarter.status}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{quarter.theme}</span>
                  </div>
                </div>

                {/* Capacity & Total Effort Pills */}
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <div className="hidden sm:flex items-center gap-2">
                    <span className="text-slate-400">Capacity Load:</span>
                    <span className="font-bold text-slate-700">{quarter.capacity}%</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold">
                    {quarter.features.length} Features ({totalEffort} pts)
                  </span>
                </div>
              </div>

              {/* Quarter Content Body */}
              {!isCollapsed && (
                <div className="p-5 space-y-4">
                  {/* Objectives Tag Strip */}
                  {quarter.objectives && quarter.objectives.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase">Objectives:</span>
                      {quarter.objectives.map((obj, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          {obj}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Feature Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quarter.features.map((feature) => (
                      <div
                        key={feature.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, feature.id)}
                        onClick={() => onFeatureClick && onFeatureClick(feature)}
                        className="group rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-grab active:cursor-grabbing space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {feature.name}
                          </h4>
                          <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 shrink-0" />
                        </div>

                        {feature.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                            {feature.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(
                              feature.status
                            )}`}
                          >
                            {feature.status}
                          </span>
                          <div className="flex items-center gap-2 text-slate-500 font-medium text-[10px]">
                            <span>Effort: {feature.effort} pts</span>
                            <span>•</span>
                            <span>{feature.sprint || 'Sprint 1'}</span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {quarter.features.length === 0 && (
                      <div className="col-span-full py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                        <p className="text-xs text-slate-400 font-semibold">No features scheduled for {quarter.quarter_name}</p>
                        <p className="text-[10px] text-slate-400">Drag a feature card here to allocate</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
