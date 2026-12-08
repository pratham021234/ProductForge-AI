'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuickAction } from '@/hooks/useDashboard';
import {
  FolderPlus,
  Search,
  Users,
  Sparkles,
  Map,
  Cpu,
  DollarSign,
  TrendingUp,
  FileBarChart,
  Loader2,
  Zap,
  ArrowRight
} from 'lucide-react';

interface QuickActionsPanelProps {
  projectId?: string;
}

const actions = [
  {
    id: 'create_project',
    title: 'New Project',
    description: 'Start fresh startup idea',
    icon: FolderPlus,
    color: 'from-blue-500 to-indigo-600',
    directUrl: '/dashboard/projects/new',
  },
  {
    id: 'run_validation',
    title: 'Run Validation',
    description: 'Analyze market viability',
    icon: Search,
    color: 'from-indigo-500 to-purple-600',
    requiresProject: true,
    subpath: '/validation',
  },
  {
    id: 'generate_personas',
    title: 'Generate Personas',
    description: 'Discover ICPs & JTBDs',
    icon: Users,
    color: 'from-purple-500 to-pink-600',
    requiresProject: true,
    subpath: '/research',
  },
  {
    id: 'generate_mvp',
    title: 'Generate MVP Scope',
    description: 'RICE feature matrix',
    icon: Sparkles,
    color: 'from-pink-500 to-rose-600',
    requiresProject: true,
    subpath: '/planning',
  },
  {
    id: 'generate_roadmap',
    title: 'Build Roadmap',
    description: 'Sprint & quarter plans',
    icon: Map,
    color: 'from-emerald-500 to-teal-600',
    requiresProject: true,
    subpath: '/roadmap',
  },
  {
    id: 'generate_architecture',
    title: 'Design Architecture',
    description: 'Postgres ERD & REST APIs',
    icon: Cpu,
    color: 'from-amber-500 to-orange-600',
    requiresProject: true,
    subpath: '/architecture',
  },
  {
    id: 'generate_cost',
    title: 'Estimate Costs',
    description: 'Cloud ops & salaries',
    icon: DollarSign,
    color: 'from-cyan-500 to-blue-600',
    requiresProject: true,
    subpath: '/costs',
  },
  {
    id: 'generate_report',
    title: 'Executive Dossier',
    description: 'Unified investor report',
    icon: FileBarChart,
    color: 'from-violet-500 to-indigo-700',
    requiresProject: true,
    subpath: '/reports',
  },
];

export function QuickActionsPanel({ projectId }: QuickActionsPanelProps) {
  const router = useRouter();
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const quickActionMutation = useQuickAction();

  const handleActionClick = (action: typeof actions[0]) => {
    setActiveActionId(action.id);

    if (action.directUrl) {
      router.push(action.directUrl);
      return;
    }

    if (action.requiresProject && !projectId) {
      setActiveActionId(null);
      router.push('/dashboard/projects');
      return;
    }

    const targetUrl = action.requiresProject
      ? `/dashboard/projects/${projectId}${action.subpath || ''}`
      : `/dashboard/projects/new`;

    // Trigger backend action orchestration
    quickActionMutation.mutate(
      { actionType: action.id, projectId },
      {
        onSettled: (data) => {
          const redirect = data?.redirect_url || targetUrl;
          router.push(redirect);
        }
      }
    );
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Instant AI Action Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              One-click autonomous agent triggers to accelerate startup milestones.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          const isLoading = activeActionId === act.id && quickActionMutation.isPending;

          return (
            <button
              key={act.id}
              onClick={() => handleActionClick(act)}
              disabled={quickActionMutation.isPending}
              className="group relative flex flex-col items-start p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-md transition-all text-left disabled:opacity-50"
            >
              {/* Icon */}
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${act.color} text-white shadow-sm group-hover:scale-105 transition-transform mb-3`}>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>

              {/* Title & Description */}
              <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {act.title}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                {act.description}
              </span>

              <span className="mt-3 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                <span>Launch</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
