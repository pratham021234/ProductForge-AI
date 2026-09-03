'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ChevronRight,
  RefreshCcw,
  GitCompare,
  Layers,
  DollarSign,
  Flame,
  Download,
  Share2,
  Sparkles,
  ShieldCheck,
  Activity,
  Plus,
} from 'lucide-react';

import {
  useCompetitorAnalysis,
  useGenerateCompetitorAnalysis,
  useRegenerateCompetitorAnalysis,
} from '@/hooks/useCompetitors';
import { useProject } from '@/hooks/useProjects';

import { CompetitorGrid } from '@/components/competitors/CompetitorGrid';
import { CompetitorSkeleton } from '@/components/competitors/CompetitorSkeleton';

export default function CompetitorsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { data: project } = useProject(projectId);
  const {
    data: analysis,
    isLoading: isFetchingAnalysis,
    error,
  } = useCompetitorAnalysis(projectId);

  const generateMutation = useGenerateCompetitorAnalysis(projectId);
  const regenerateMutation = useRegenerateCompetitorAnalysis(projectId);

  const handleRefresh = async () => {
    try {
      await regenerateMutation.mutateAsync();
      toast.success('Competitor Intelligence updated successfully!');
    } catch (err) {
      toast.error('Failed to regenerate competitor research.');
    }
  };

  const competitors = analysis?.competitors || [];
  const pricing = analysis?.pricing_analysis;
  const features = analysis?.feature_matrix || [];
  const marketGaps = analysis?.market_gaps || [];

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 selection:bg-indigo-500 selection:text-white">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-6 lg:px-10 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left: Breadcrumbs & Title */}
          <div>
            <nav className="flex items-center space-x-2 text-xs font-medium text-slate-500 mb-1" aria-label="Breadcrumb">
              <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
                Dashboard
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <Link href={`/dashboard/projects/${projectId}`} className="hover:text-slate-900 transition-colors">
                {project?.name || 'Project'}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-bold text-slate-900">Competitor Intelligence</span>
            </nav>

            <div className="flex items-center gap-3">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Competitor Intelligence Hub</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                {competitors.length} Active Competitors Tracked
              </span>
            </div>
          </div>

          {/* Right: Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRefresh}
              disabled={regenerateMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all disabled:opacity-50"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
              {regenerateMutation.isPending ? 'Scanning...' : 'Refresh Research'}
            </button>

            <Link
              href={`/dashboard/projects/${projectId}/competitors/compare`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-sm transition-all hover:shadow-md"
            >
              <GitCompare className="w-3.5 h-3.5" />
              Side-by-Side Compare
            </Link>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8 space-y-8">
        {/* Navigation Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            href={`/dashboard/projects/${projectId}/competitors/compare`}
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <GitCompare className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Competitor Compare</h4>
                <p className="text-[11px] text-slate-500">3-Way Side-by-Side</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href={`/dashboard/projects/${projectId}/competitors/feature-matrix`}
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Feature Matrix</h4>
                <p className="text-[11px] text-slate-500">{features.length} Features Mapped</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href={`/dashboard/projects/${projectId}/competitors/pricing`}
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Pricing Intelligence</h4>
                <p className="text-[11px] text-slate-500">{pricing?.average_price || '$39/mo'} Avg Price</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href={`/dashboard/projects/${projectId}/competitors/market-gaps`}
            className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Market Gaps</h4>
                <p className="text-[11px] text-slate-500">{marketGaps.length} Strategic Voids</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Loading / Content State */}
        {isFetchingAnalysis && competitors.length === 0 ? (
          <CompetitorSkeleton />
        ) : (
          <CompetitorGrid competitors={competitors} isLoading={isFetchingAnalysis} />
        )}
      </div>
    </div>
  );
}
