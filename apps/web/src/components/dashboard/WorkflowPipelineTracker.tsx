'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { WorkflowTrackingResponse, WorkflowStageItem } from '@/hooks/useDashboard';
import {
  GitCommit,
  GitBranch,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlayCircle,
  ArrowRight,
  Layers,
  Calendar,
  ListOrdered
} from 'lucide-react';

interface WorkflowPipelineTrackerProps {
  workflow?: WorkflowTrackingResponse;
}

type ViewMode = 'pipeline' | 'timeline' | 'stepper';

export function WorkflowPipelineTracker({ workflow }: WorkflowPipelineTrackerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('pipeline');

  if (!workflow || !workflow.stages.length) return null;

  const { stages, current_stage_index, overall_status } = workflow;

  const getStageStatusBadge = (status: WorkflowStageItem['status']) => {
    switch (status) {
      case 'Completed':
        return {
          icon: CheckCircle2,
          color: 'text-emerald-500',
          bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          dot: 'bg-emerald-500',
          ring: 'ring-emerald-400'
        };
      case 'In Progress':
        return {
          icon: PlayCircle,
          color: 'text-indigo-500',
          bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
          dot: 'bg-indigo-500 animate-pulse',
          ring: 'ring-indigo-400'
        };
      case 'Blocked':
        return {
          icon: AlertCircle,
          color: 'text-rose-500',
          bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          dot: 'bg-rose-500',
          ring: 'ring-rose-400'
        };
      default:
        return {
          icon: Clock,
          color: 'text-slate-400',
          bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700',
          dot: 'bg-slate-300 dark:bg-slate-600',
          ring: 'ring-slate-300 dark:ring-slate-700'
        };
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Cross-Module Workflow Engine
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                10-Stage Pipeline
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-stage dependency orchestration: Idea → Validation → Competitors → MVP → Roadmap → Architecture → Report.
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('pipeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'pipeline'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Pipeline</span>
          </button>
          <button
            onClick={() => setViewMode('stepper')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'stepper'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Stepper</span>
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'timeline'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: PIPELINE HORIZONTAL FLOW */}
      {viewMode === 'pipeline' && (
        <div className="overflow-x-auto pb-4 pt-1">
          <div className="flex items-center gap-3 min-w-[950px]">
            {stages.map((stage, idx) => {
              const statusStyle = getStageStatusBadge(stage.status);
              const isCurrent = idx === current_stage_index;

              return (
                <React.Fragment key={stage.id}>
                  <Link
                    href={stage.route_path}
                    className={`flex-1 min-w-[155px] rounded-xl p-4 border transition-all relative flex flex-col justify-between ${
                      stage.status === 'Completed'
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-400'
                        : isCurrent
                        ? 'bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700 shadow-sm'
                        : stage.status === 'Blocked'
                        ? 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 opacity-75'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      {/* Step index & status dot */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Stage {stage.stage_number}
                        </span>
                        <span className={`w-2.5 h-2.5 rounded-full ${statusStyle.dot}`} />
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {stage.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug line-clamp-2">
                        {stage.dependency_status}
                      </p>
                    </div>

                    {/* Completion bar */}
                    <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {stage.completion_percentage}%
                      </span>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${statusStyle.bg}`}>
                        {stage.status}
                      </span>
                    </div>
                  </Link>

                  {/* Connecting Arrow between stages */}
                  {idx < stages.length - 1 && (
                    <div className="shrink-0 text-slate-300 dark:text-slate-600">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: STEPPER VIEW */}
      {viewMode === 'stepper' && (
        <div className="space-y-4">
          <nav aria-label="Progress">
            <ol role="list" className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 md:flex md:divide-y-0">
              {stages.slice(0, 5).map((stage, stepIdx) => {
                const statusStyle = getStageStatusBadge(stage.status);
                return (
                  <li key={stage.id} className="relative md:flex md:flex-1">
                    <Link
                      href={stage.route_path}
                      className="group flex w-full items-center p-4 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          stage.status === 'Completed'
                            ? 'bg-emerald-600 text-white'
                            : stage.status === 'In Progress'
                            ? 'bg-indigo-600 text-white'
                            : 'border-2 border-slate-300 text-slate-500'
                        }`}>
                          {stage.status === 'Completed' ? '✓' : stage.stage_number}
                        </span>
                        <span className="flex flex-col">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{stage.name}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{stage.status}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <nav aria-label="Progress Part 2">
            <ol role="list" className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 md:flex md:divide-y-0">
              {stages.slice(5, 10).map((stage) => {
                return (
                  <li key={stage.id} className="relative md:flex md:flex-1">
                    <Link
                      href={stage.route_path}
                      className="group flex w-full items-center p-4 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          stage.status === 'Completed'
                            ? 'bg-emerald-600 text-white'
                            : stage.status === 'In Progress'
                            ? 'bg-indigo-600 text-white'
                            : 'border-2 border-slate-300 text-slate-500'
                        }`}>
                          {stage.status === 'Completed' ? '✓' : stage.stage_number}
                        </span>
                        <span className="flex flex-col">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{stage.name}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{stage.status}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      )}

      {/* VIEW 3: TIMELINE VIEW */}
      {viewMode === 'timeline' && (
        <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {stages.map((stage) => {
            const statusStyle = getStageStatusBadge(stage.status);

            return (
              <div key={stage.id} className="relative flex items-start justify-between gap-4">
                {/* Dot */}
                <div className={`absolute -left-[19px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-slate-900 ${statusStyle.dot}`} />

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                      Stage {stage.stage_number}: {stage.name}
                    </h5>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusStyle.bg}`}>
                      {stage.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {stage.dependency_status}
                  </p>
                  {stage.prerequisites.length > 0 && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Prerequisites: {stage.prerequisites.join(', ')}
                    </p>
                  )}
                </div>

                <Link
                  href={stage.route_path}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 shrink-0"
                >
                  <span>Open Stage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
