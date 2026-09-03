'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ActivityItem, useDashboardActivities } from '@/hooks/useDashboard';
import {
  Activity,
  Search,
  Users,
  Map,
  Cpu,
  DollarSign,
  FileBarChart,
  TrendingUp,
  FolderKanban,
  Clock,
  User,
  Filter,
  ChevronRight
} from 'lucide-react';

interface ActivityFeedProps {
  initialActivities?: ActivityItem[];
  projectId?: string;
}

const filterTabs = [
  { id: 'all', label: 'All', icon: Activity },
  { id: 'research', label: 'Research', icon: Search },
  { id: 'roadmaps', label: 'Roadmaps', icon: Map },
  { id: 'architecture', label: 'Architecture', icon: Cpu },
  { id: 'costs', label: 'Costs', icon: DollarSign },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
  { id: 'predictions', label: 'Predictions', icon: TrendingUp },
];

export function ActivityFeed({ initialActivities = [], projectId }: ActivityFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [page, setPage] = useState<number>(1);

  const { data: activityData, isLoading } = useDashboardActivities({
    projectId,
    category: selectedCategory,
    page,
    size: 8,
  });

  const activities = activityData?.items || initialActivities;
  const totalPages = activityData?.pages || 1;

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'research':
        return { icon: Search, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60' };
      case 'roadmaps':
        return { icon: Map, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' };
      case 'architecture':
        return { icon: Cpu, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' };
      case 'costs':
        return { icon: DollarSign, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' };
      case 'reports':
        return { icon: FileBarChart, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' };
      case 'predictions':
        return { icon: TrendingUp, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' };
      case 'projects':
        return { icon: FolderKanban, color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' };
      default:
        return { icon: Activity, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' };
    }
  };

  const formatRelativeTime = (dateStr: string) => {
    try {
      const now = new Date();
      const date = new Date(dateStr);
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

      if (diffInSeconds < 60) return 'Just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
      if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Real-time Activity Stream
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live audit events, autonomous agent actions, and collaborator updates.
            </p>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {filterTabs.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedCategory(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Activity Timeline List */}
      {isLoading ? (
        <div className="space-y-4 py-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex items-start gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
          No recent activity found for the selected filter.
        </div>
      ) : (
        <div className="relative pl-4 space-y-6 before:absolute before:left-7 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
          {activities.map((item, idx) => {
            const catStyle = getCategoryIcon(item.category);
            const CatIcon = catStyle.icon;
            const timeAgo = formatRelativeTime(item.created_at);

            return (
              <div key={item.id || idx} className="relative flex items-start gap-4 group">
                {/* Icon Circle */}
                <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 ${catStyle.color} shrink-0 shadow-sm`}>
                  <CatIcon className="w-3.5 h-3.5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-800 dark:text-slate-200">
                      <span className="font-bold text-slate-900 dark:text-white mr-1.5">
                        {item.user_name || 'System AI Agent'}
                      </span>
                      {item.action}
                    </p>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {timeAgo}
                    </span>
                  </div>

                  {item.project_name && (
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Project:
                      </span>
                      <Link
                        href={`/dashboard/projects/${item.project_id || ''}`}
                        className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                      >
                        {item.project_name}
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
