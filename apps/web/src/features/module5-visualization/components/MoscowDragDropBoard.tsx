'use client';

import React, { useState } from 'react';
import { VisFeature } from '../types';
import {
  GripVertical,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  GitBranch,
  Search,
  Filter,
  Flame,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

interface MoscowDragDropBoardProps {
  features: VisFeature[];
  onFeatureClick?: (f: VisFeature) => void;
  onUpdateCategory?: (featureId: string, newCategory: string) => Promise<void>;
  isUpdating?: boolean;
}

const COLUMNS = [
  {
    id: 'Must Have',
    title: 'Must Have',
    subtitle: 'Critical MVP Core',
    color: 'emerald',
    headerBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    colBorder: 'border-emerald-200/80',
    dropHover: 'bg-emerald-50/50 ring-2 ring-emerald-400',
    badge: 'bg-emerald-600 text-white',
  },
  {
    id: 'Should Have',
    title: 'Should Have',
    subtitle: 'Important But Non-Blocker',
    color: 'blue',
    headerBg: 'bg-blue-50 text-blue-800 border-blue-200',
    colBorder: 'border-blue-200/80',
    dropHover: 'bg-blue-50/50 ring-2 ring-blue-400',
    badge: 'bg-blue-600 text-white',
  },
  {
    id: 'Could Have',
    title: 'Could Have',
    subtitle: 'Desirable If Time Permits',
    color: 'amber',
    headerBg: 'bg-amber-50 text-amber-800 border-amber-200',
    colBorder: 'border-amber-200/80',
    dropHover: 'bg-amber-50/50 ring-2 ring-amber-400',
    badge: 'bg-amber-600 text-white',
  },
  {
    id: "Won't Have",
    title: "Won't Have",
    subtitle: 'Explicitly Deferred (V2+)',
    color: 'rose',
    headerBg: 'bg-rose-50 text-rose-800 border-rose-200',
    colBorder: 'border-rose-200/80',
    dropHover: 'bg-rose-50/50 ring-2 ring-rose-400',
    badge: 'bg-rose-600 text-white',
  },
];

export const MoscowDragDropBoard: React.FC<MoscowDragDropBoardProps> = ({
  features,
  onFeatureClick,
  onUpdateCategory,
  isUpdating = false,
}) => {
  const [draggedFeatureId, setDraggedFeatureId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFeatures = features.filter(
    (f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalFeaturesCount = features.length || 1;

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
    setDraggedFeatureId(id);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    setDragOverCol(colId);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = async (e: React.DragEvent, targetCategory: string) => {
    e.preventDefault();
    setDragOverCol(null);
    const featureId = e.dataTransfer.getData('text/plain') || draggedFeatureId;
    if (!featureId) return;

    const feature = features.find((f) => f.id === featureId);
    if (!feature || feature.moscow_category === targetCategory) return;

    if (onUpdateCategory) {
      try {
        await onUpdateCategory(featureId, targetCategory);
        toast.success(`Moved "${feature.name}" to ${targetCategory}`);
      } catch {
        toast.error('Failed to update feature category.');
      }
    }
    setDraggedFeatureId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter features by name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Info className="w-4 h-4 text-indigo-500" />
          <span>Drag cards between columns to dynamically adjust release scope.</span>
        </div>
      </div>

      {/* 4 Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {COLUMNS.map((col) => {
          const colFeatures = filteredFeatures.filter((f) => f.moscow_category === col.id);
          const totalEffort = colFeatures.reduce((acc, f) => acc + (f.rice_effort || 1), 0);
          const percentage = Math.round((colFeatures.length / totalFeaturesCount) * 100);
          const isOver = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`flex flex-col rounded-2xl border bg-slate-50/50 p-4 transition-all duration-200 min-h-[520px] ${
                col.colBorder
              } ${isOver ? col.dropHover : 'shadow-xs'}`}
            >
              {/* Column Header Card */}
              <div className="mb-4 pb-3 border-b border-slate-200/80">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${col.badge}`}>
                      {col.title}
                    </span>
                  </div>
                  <span className="text-xs font-black text-slate-700">{colFeatures.length}</span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">{col.subtitle}</p>

                {/* Progress Mini Bar */}
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                  <span>Effort: {totalEffort.toFixed(0)} pts</span>
                  <span>{percentage}% of MVP</span>
                </div>
                <div className="mt-1 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      col.color === 'emerald'
                        ? 'bg-emerald-500'
                        : col.color === 'blue'
                        ? 'bg-blue-500'
                        : col.color === 'amber'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* Feature Cards Container */}
              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {colFeatures.map((feature) => {
                  const depsCount = (feature.dependencies || []).length;
                  const blocksCount = (feature.blocks || []).length;
                  const isDragging = draggedFeatureId === feature.id;

                  return (
                    <div
                      key={feature.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, feature.id)}
                      onClick={() => onFeatureClick && onFeatureClick(feature)}
                      className={`group relative rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-grab active:cursor-grabbing ${
                        isDragging ? 'opacity-40 scale-95' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-950 transition-colors leading-snug line-clamp-2">
                          {feature.name}
                        </h4>
                        <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                      </div>

                      {feature.description && (
                        <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                          {feature.description}
                        </p>
                      )}

                      {/* RICE / ICE Metrics Pill Strip */}
                      <div className="mt-3 flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-500">RICE:</span>
                          <span className="font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                            {feature.rice_score.toFixed(0)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                          <span>Effort:</span>
                          <span className="font-bold text-slate-700">{feature.rice_effort} pts</span>
                        </div>
                      </div>

                      {/* Dependency Tags */}
                      {(depsCount > 0 || blocksCount > 0) && (
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-2 text-[10px] text-slate-500">
                          {depsCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                              <GitBranch className="w-2.5 h-2.5" />
                              {depsCount} blocked by
                            </span>
                          )}
                          {blocksCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                              <ArrowRight className="w-2.5 h-2.5" />
                              blocks {blocksCount}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {colFeatures.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-40 rounded-xl border border-dashed border-slate-200 bg-white/40 text-center p-4">
                    <p className="text-xs font-semibold text-slate-400">No features in {col.title}</p>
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
