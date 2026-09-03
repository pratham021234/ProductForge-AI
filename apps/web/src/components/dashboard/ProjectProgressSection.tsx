'use client';

import React from 'react';
import Link from 'next/link';
import { ModulesProgressSummary, ModuleProgressItem } from '@/hooks/useDashboard';
import {
  Search,
  Users,
  UserCheck,
  Sparkles,
  Map,
  Cpu,
  DollarSign,
  TrendingUp,
  FileBarChart,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
  PlayCircle
} from 'lucide-react';

interface ProjectProgressSectionProps {
  summary?: ModulesProgressSummary;
}

// Icon helper
const iconMap: Record<string, React.ElementType> = {
  Search,
  Users,
  UserCheck,
  Sparkles,
  Map,
  Cpu,
  DollarSign,
  TrendingUp,
  FileBarChart,
};

export function ProjectProgressSection({ summary }: ProjectProgressSectionProps) {
  if (!summary) return null;

  const { completed_modules, total_modules, overall_percentage, modules } = summary;

  const getStatusBadge = (status: ModuleProgressItem['status']) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            Completed
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            <PlayCircle className="w-3 h-3 text-indigo-500" />
            In Progress
          </span>
        );
      case 'Blocked':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <AlertCircle className="w-3 h-3 text-rose-500" />
            Blocked
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <Clock className="w-3 h-3 text-slate-400" />
            Not Started
          </span>
        );
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-md border border-indigo-900/40 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Platform Execution Pipeline
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {completed_modules} of {total_modules} Modules Completed
            </h3>
            <p className="text-sm text-slate-300 max-w-xl">
              {completed_modules === 9
                ? 'All intelligence modules are fully synchronized. Your startup dossier is investor-ready.'
                : `Complete remaining modules to maximize your AI startup readiness and risk mitigation.`}
            </p>
          </div>

          {/* Large percentage display */}
          <div className="flex flex-col items-start md:items-end justify-center">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                {overall_percentage}%
              </span>
              <span className="text-xs font-medium text-indigo-300 uppercase tracking-wider">Overall</span>
            </div>
            <span className="text-xs text-slate-400 mt-0.5">
              {completed_modules}/{total_modules} modules active
            </span>
          </div>
        </div>

        {/* Gradient Progress Bar */}
        <div className="relative mt-6">
          <div className="w-full bg-slate-800/80 rounded-full h-3 p-0.5 border border-slate-700/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-1000 shadow-sm"
              style={{ width: `${Math.max(5, overall_percentage)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 9-Module Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Intelligence Modules
          </h4>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Click any module to open command center
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const IconComponent = iconMap[mod.icon] || Sparkles;
            const updatedDate = formatDate(mod.last_updated);

            return (
              <Link
                key={mod.id}
                href={mod.route_path}
                className="group relative rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Icon & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    {getStatusBadge(mod.status)}
                  </div>

                  {/* Title & Description */}
                  <h5 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {mod.name}
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                    {mod.summary_text}
                  </p>
                </div>

                {/* Bottom Bar: Progress meter & action */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Progress: {mod.completion_percentage}%</span>
                    {updatedDate && <span>{updatedDate}</span>}
                  </div>

                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        mod.status === 'Completed'
                          ? 'bg-emerald-500'
                          : mod.status === 'In Progress'
                          ? 'bg-indigo-500'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={{ width: `${mod.completion_percentage}%` }}
                    />
                  </div>

                  <div className="pt-1 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    <span>{mod.action_label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
