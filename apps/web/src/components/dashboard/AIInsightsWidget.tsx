'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AIInsightItem, useDismissInsight } from '@/hooks/useDashboard';
import {
  Sparkles,
  Zap,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  X,
  Bookmark,
  BookmarkCheck,
  RefreshCw,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface AIInsightsWidgetProps {
  insights?: AIInsightItem[];
  projectId?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function AIInsightsWidget({
  insights = [],
  projectId,
  onRefresh,
  isRefreshing = false,
}: AIInsightsWidgetProps) {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const dismissMutation = useDismissInsight();

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => new Set(prev).add(id));
    dismissMutation.mutate({ insightId: id, projectId });
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleInsights = insights.filter((ins) => !dismissedIds.has(ins.id));

  // Type styling helper
  const getTypeBadge = (type: AIInsightItem['type']) => {
    switch (type) {
      case 'Opportunity':
        return {
          icon: Zap,
          badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          indicator: 'bg-emerald-500'
        };
      case 'Risk':
        return {
          icon: AlertTriangle,
          badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          indicator: 'bg-rose-500'
        };
      case 'Strategy':
        return {
          icon: TrendingUp,
          badge: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
          indicator: 'bg-purple-500'
        };
      case 'Benchmark':
        return {
          icon: ShieldCheck,
          badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
          indicator: 'bg-blue-500'
        };
      default:
        return {
          icon: Lightbulb,
          badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          indicator: 'bg-amber-500'
        };
    }
  };

  // Priority badge helper
  const getPriorityBadge = (priority: AIInsightItem['priority']) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 font-bold';
      case 'High':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200 font-semibold';
      case 'Medium':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200 font-medium';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-normal';
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Autonomous AI Recommendations
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {visibleInsights.length} Active
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-agent strategic heuristics synthesized from market validation, competitors & engineering scope.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          title="Recalculate AI insights"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
          <span>{isRefreshing ? 'Analyzing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Insights List */}
      {visibleInsights.length === 0 ? (
        <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            All AI Recommendations Addressed
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Your intelligence signals are fully synchronized. As you update modules, new strategic guidance will emerge.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleInsights.map((insight) => {
            const typeStyle = getTypeBadge(insight.type);
            const TypeIcon = typeStyle.icon;
            const isSaved = savedIds.has(insight.id);
            const confidencePercent = Math.round(insight.confidence_score * 100);

            return (
              <div
                key={insight.id}
                className="group relative rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 p-5 hover:bg-white dark:hover:bg-slate-800/80 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all space-y-3"
              >
                {/* Top Meta Bar */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Insight Type */}
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${typeStyle.badge}`}>
                      <TypeIcon className="w-3 h-3" />
                      {insight.type}
                    </span>

                    {/* Priority Level */}
                    <span className={`px-2 py-0.5 rounded text-[11px] ${getPriorityBadge(insight.priority)}`}>
                      {insight.priority} Priority
                    </span>

                    {/* Module Tag */}
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {insight.module}
                    </span>
                  </div>

                  {/* Confidence & Actions */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900">
                      {confidencePercent}% Confidence
                    </span>

                    {/* Bookmark */}
                    <button
                      onClick={() => toggleSave(insight.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      title={isSaved ? 'Bookmarked' : 'Bookmark insight'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    {/* Dismiss */}
                    <button
                      onClick={() => handleDismiss(insight.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      title="Dismiss insight"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Insight Content */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {insight.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {insight.description}
                  </p>
                </div>

                {/* Recommendation Box */}
                <div className="rounded-lg bg-white dark:bg-slate-900 p-3 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-xs text-slate-700 dark:text-slate-300 flex-1">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">
                      Recommended Next Step:
                    </span>
                    {insight.recommendation}
                  </div>

                  {insight.action_url && insight.action_label && (
                    <Link
                      href={insight.action_url}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm shrink-0"
                    >
                      <span>{insight.action_label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
