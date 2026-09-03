'use client';

import React from 'react';
import { MetricCards, ExecutiveMetric } from '@/hooks/useDashboard';
import {
  FolderKanban,
  FileBarChart,
  Users,
  Activity,
  Map,
  Cpu,
  TrendingUp,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

interface DashboardSummaryMetricsProps {
  metrics?: MetricCards;
}

const iconMap: Record<string, React.ElementType> = {
  FolderKanban,
  FileBarChart,
  Users,
  Activity,
  Map,
  Cpu,
  TrendingUp,
  UserCheck,
};

export function DashboardSummaryMetrics({ metrics }: DashboardSummaryMetricsProps) {
  if (!metrics) return null;

  const defaultMetrics: ExecutiveMetric[] = metrics.executive_metrics?.length
    ? metrics.executive_metrics
    : [
        {
          key: 'projects',
          title: 'Total Projects',
          value: metrics.total_projects,
          delta: '+12% this month',
          trend: 'up',
          description: 'Active workspaces',
          icon: 'FolderKanban',
        },
        {
          key: 'reports',
          title: 'Executive Reports',
          value: metrics.total_reports,
          delta: '+25% vs last month',
          trend: 'up',
          description: 'Published dossiers',
          icon: 'FileBarChart',
        },
        {
          key: 'personas',
          title: 'Customer Personas',
          value: metrics.total_personas || 0,
          delta: '+18% profiles',
          trend: 'up',
          description: 'Target ICPs generated',
          icon: 'Users',
        },
        {
          key: 'competitors',
          title: 'Competitors Tracked',
          value: metrics.total_competitors || 0,
          delta: '+8% benchmarks',
          trend: 'up',
          description: 'Pricing & gap matrices',
          icon: 'Activity',
        },
        {
          key: 'roadmaps',
          title: 'Roadmaps Created',
          value: metrics.total_roadmaps || 0,
          delta: '+15% sprints',
          trend: 'up',
          description: 'Delivery timelines',
          icon: 'Map',
        },
        {
          key: 'architectures',
          title: 'Architecture Blueprints',
          value: metrics.total_architectures || 0,
          delta: '+20% system specs',
          trend: 'up',
          description: 'Database ERDs & APIs',
          icon: 'Cpu',
        },
      ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {defaultMetrics.map((item) => {
        const IconComponent = (item.icon && iconMap[item.icon]) ? iconMap[item.icon] : FolderKanban;
        const isUp = item.trend === 'up';
        const isDown = item.trend === 'down';

        return (
          <div
            key={item.key}
            className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Icon & Trend Delta */}
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                  <IconComponent className="w-5 h-5" />
                </div>

                <div
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    isUp
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : isDown
                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isUp && <ArrowUpRight className="w-3 h-3" />}
                  {isDown && <ArrowDownRight className="w-3 h-3" />}
                  {!isUp && !isDown && <Minus className="w-3 h-3" />}
                  <span>{item.delta}</span>
                </div>
              </div>

              {/* Title & Count */}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block truncate">
                {item.title}
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {item.value.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Sub-label description */}
            {item.description && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 truncate">
                {item.description}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
