"use client";

import React from 'react';
import { useCompetitorDashboardSummary } from '@/hooks/useDashboard';
import { Users, DollarSign, Target, Activity, LayoutGrid, Zap, Loader2 } from 'lucide-react';

export function ExecutiveOverview({ projectId }: { projectId: string }) {
  const { data: summary, isLoading } = useCompetitorDashboardSummary(projectId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (!summary) return null;

  const metrics = [
    { title: "Total Competitors", value: summary.total_competitors, icon: Users, color: "text-blue-500" },
    { title: "Avg Pricing", value: `$${summary.average_pricing.toFixed(2)}`, icon: DollarSign, color: "text-emerald-500" },
    { title: "Opportunity Score", value: `${summary.opportunity_score.toFixed(1)}/10`, icon: Target, color: "text-purple-500" },
    { title: "Intensity", value: summary.competition_intensity, icon: Activity, color: "text-amber-500" },
    { title: "Market Gaps", value: summary.market_gap_count, icon: LayoutGrid, color: "text-indigo-500" },
    { title: "Differentiation", value: `${summary.differentiation_score.toFixed(1)}/10`, icon: Zap, color: "text-rose-500" }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        return (
          <div key={i} className="bg-card border rounded-xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{m.title}</span>
              <Icon className={`w-4 h-4 ${m.color}`} />
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight">{m.value}</div>
          </div>
        );
      })}
    </div>
  );
}
