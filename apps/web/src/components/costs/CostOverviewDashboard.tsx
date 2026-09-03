'use client';

import React from 'react';
import { CostEstimationData } from '@/features/costs/types';
import {
  DollarSign,
  Users,
  Calendar,
  Cloud,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Zap,
} from 'lucide-react';

interface CostOverviewDashboardProps {
  costData: CostEstimationData;
  onNavigateTab?: (tab: string) => void;
  className?: string;
}

export const CostOverviewDashboard: React.FC<CostOverviewDashboardProps> = ({
  costData,
  onNavigateTab,
  className = '',
}) => {
  const {
    estimated_budget,
    timeline_months,
    team_size,
    cloud_cost_monthly,
    maintenance_cost_monthly,
    success_confidence,
    risk_buffer_percentage,
    reasoning,
  } = costData;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Top Banner with Financial Summary */}
      <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-slate-900 via-slate-950 to-emerald-950 p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              AI Financial Projections & Budgeting
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              MVP Development & Operating Budget
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{reasoning}</p>
          </div>

          {/* Success Confidence Gauge */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 shrink-0">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/30 border-4 border-emerald-400 text-white font-black text-xl shadow-inner">
              {success_confidence}%
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                Success Confidence
              </span>
              <span className="text-sm font-extrabold text-white">High Predictability</span>
              <span className="text-[11px] text-emerald-300 block mt-0.5">
                +{risk_buffer_percentage}% contingency buffer
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Core KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Estimated MVP Budget</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{formatMoney(estimated_budget)}</div>
          <p className="text-[10px] text-slate-400">Total build & launch cost</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Team Size</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {team_size} <span className="text-xs font-bold text-slate-400">Engineers</span>
          </div>
          <p className="text-[10px] text-slate-400">Senior Fullstack squad</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Launch Timeline</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {timeline_months} <span className="text-xs font-bold text-slate-400">Months</span>
          </div>
          <p className="text-[10px] text-slate-400">4 two-week sprint cycles</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Monthly Cloud Cost</span>
            <Cloud className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {formatMoney(cloud_cost_monthly)} <span className="text-xs font-bold text-slate-400">/mo</span>
          </div>
          <p className="text-[10px] text-slate-400">Vercel, AWS RDS, Redis, Qdrant</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Monthly Maintenance</span>
            <ShieldCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {formatMoney(maintenance_cost_monthly)} <span className="text-xs font-bold text-slate-400">/mo</span>
          </div>
          <p className="text-[10px] text-slate-400">Patches, monitoring, and backups</p>
        </div>
      </div>

      {/* Quick Launchpad Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <button
          onClick={() => onNavigateTab && onNavigateTab('breakdown')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-600">
                Detailed Cost Breakdown
              </span>
              <span className="text-[11px] text-slate-500">Dev, Infra, AI & Ops categories</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('scenarios')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-600">
                Scenario Comparison Engine
              </span>
              <span className="text-[11px] text-slate-500">Bootstrapped vs Startup vs Enterprise</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('team')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-600">
                Team Size & Allocation Plan
              </span>
              <span className="text-[11px] text-slate-500">Roles, rates, and duration</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
        </button>
      </div>
    </div>
  );
};
