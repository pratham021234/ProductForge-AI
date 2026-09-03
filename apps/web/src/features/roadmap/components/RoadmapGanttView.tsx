'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapFeature } from '../types';
import {
  Calendar,
  ZoomIn,
  ZoomOut,
  Layers,
  Filter,
  Flag,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

interface RoadmapGanttViewProps {
  roadmap: RoadmapData;
  onFeatureClick?: (f: RoadmapFeature) => void;
}

export const RoadmapGanttView: React.FC<RoadmapGanttViewProps> = ({
  roadmap,
  onFeatureClick,
}) => {
  const [scale, setScale] = useState<'weeks' | 'months' | 'quarters'>('months');
  const [filterQuarter, setFilterQuarter] = useState<string>('all');

  const allFeatures: RoadmapFeature[] = [];
  roadmap.quarters.forEach((q) => {
    if (filterQuarter === 'all' || q.quarter_name === filterQuarter) {
      q.features.forEach((f) => allFeatures.push(f));
    }
  });

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Map start/end dates or compute relative Gantt bar width & offset
  const getGanttPosition = (feature: RoadmapFeature, idx: number) => {
    let startMonth = 0;
    let durationMonths = 1.5;

    if (feature.start_date) {
      const m = parseInt(feature.start_date.split('-')[1]) - 1;
      startMonth = isNaN(m) ? idx % 10 : m;
    } else {
      startMonth = (idx * 1.2) % 11;
    }

    const leftPercent = (startMonth / 12) * 100;
    const widthPercent = Math.max(7, (durationMonths / 12) * 100);

    return { left: `${leftPercent}%`, width: `${widthPercent}%` };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500 text-white';
      case 'In Progress':
      case 'Active':
        return 'bg-indigo-600 text-white';
      case 'Delayed':
        return 'bg-rose-500 text-white';
      default:
        return 'bg-slate-400 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Filter Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900">Interactive Gantt Timeline View</h3>
            <p className="text-xs text-slate-500">
              Visual duration bars with milestone checkpoints and delivery progress.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Quarter Filter */}
          <select
            value={filterQuarter}
            onChange={(e) => setFilterQuarter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Quarters</option>
            {roadmap.quarters.map((q) => (
              <option key={q.quarter_name} value={q.quarter_name}>
                {q.quarter_name}
              </option>
            ))}
          </select>

          {/* Scale Buttons */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              onClick={() => setScale('weeks')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                scale === 'weeks' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Weeks
            </button>
            <button
              onClick={() => setScale('months')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                scale === 'months' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Months
            </button>
            <button
              onClick={() => setScale('quarters')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                scale === 'quarters' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Quarters
            </button>
          </div>
        </div>
      </div>

      {/* Gantt Chart Container */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="min-w-[900px]">
          {/* Header Timeline Columns */}
          <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50/80 text-center text-xs font-bold text-slate-600 py-3">
            {months.map((m, i) => (
              <div key={i} className="border-r border-slate-200/60 last:border-r-0">
                {m} 2026
              </div>
            ))}
          </div>

          {/* Milestone Checkpoints Row */}
          <div className="relative h-12 border-b border-slate-100 bg-indigo-50/20 flex items-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 mr-4">
              Milestones:
            </span>
            <div className="relative flex-1 h-full">
              {roadmap.milestones.map((m, idx) => {
                const monthIdx = parseInt(m.due_date.split('-')[1]) - 1 || idx * 2.5;
                const leftPos = `${(monthIdx / 12) * 100}%`;

                return (
                  <div
                    key={m.id}
                    style={{ left: leftPos }}
                    className="absolute top-2 -translate-x-1/2 flex items-center gap-1 bg-white border border-indigo-200 px-2 py-0.5 rounded-full shadow-xs text-[10px] font-bold text-indigo-900 cursor-pointer hover:border-indigo-500 transition-colors"
                    title={`${m.title} (Due: ${m.due_date})`}
                  >
                    <Flag className="w-2.5 h-2.5 text-indigo-600" />
                    <span className="line-clamp-1 max-w-[100px]">{m.title}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Features Gantt Bars Rows */}
          <div className="divide-y divide-slate-100">
            {allFeatures.map((f, idx) => {
              const pos = getGanttPosition(f, idx);
              const progressPct = f.progress ?? (f.status === 'Completed' ? 100 : f.status === 'In Progress' ? 65 : 0);

              return (
                <div key={f.id} className="relative h-16 flex items-center hover:bg-slate-50/50 transition-colors">
                  {/* Left Label */}
                  <div className="w-64 pl-5 pr-2 z-10">
                    <span
                      onClick={() => onFeatureClick && onFeatureClick(f)}
                      className="text-xs font-bold text-slate-900 hover:text-indigo-600 cursor-pointer line-clamp-1 block"
                    >
                      {f.name}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                      <span>{f.effort} pts</span>
                      <span>•</span>
                      <span>{f.status}</span>
                    </div>
                  </div>

                  {/* Right Timeline Canvas with Bars */}
                  <div className="relative flex-1 h-full flex items-center pr-4">
                    {/* Vertical Month Grid Lines */}
                    <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                      {months.map((_, i) => (
                        <div key={i} className="border-r border-slate-100 last:border-r-0 h-full" />
                      ))}
                    </div>

                    {/* Gantt Bar */}
                    <div
                      style={{ left: pos.left, width: pos.width }}
                      onClick={() => onFeatureClick && onFeatureClick(f)}
                      className={`absolute h-8 rounded-xl shadow-xs flex items-center justify-between px-2.5 text-xs font-bold cursor-pointer transition-all hover:ring-2 hover:ring-indigo-400 ${getStatusColor(
                        f.status
                      )}`}
                    >
                      <span className="line-clamp-1 text-[11px]">{f.name}</span>
                      <span className="text-[10px] font-black opacity-90">{progressPct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
