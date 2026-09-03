'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, ArrowLeft, GitCompare, Download, Share2 } from 'lucide-react';
import { toast } from 'sonner';

import {
  useCompetitorComparison,
  useCompetitors,
} from '@/hooks/useCompetitors';
import { useProject } from '@/hooks/useProjects';
import { CompetitorComparisonWorkspace } from '@/components/competitors/CompetitorComparisonWorkspace';
import { LoadingState } from '@/components/ui/states';

export default function CompetitorComparePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = params.id as string;

  const rawIds = searchParams.get('ids');
  const initialIds = rawIds ? rawIds.split(',').filter(Boolean) : [];

  const { data: project } = useProject(projectId);
  const { data: allCompetitors = [] } = useCompetitors(projectId);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);

  useEffect(() => {
    if (initialIds.length > 0) {
      setSelectedIds(initialIds);
    } else if (allCompetitors.length > 0 && selectedIds.length === 0) {
      setSelectedIds(allCompetitors.slice(0, 3).map((c) => c.id));
    }
  }, [allCompetitors, rawIds]);

  const { data: comparison, isLoading } = useCompetitorComparison(
    projectId,
    selectedIds.length > 0 ? selectedIds : undefined
  );

  const handleToggleCompetitor = (id: string) => {
    let next: string[];
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 1) {
        toast.error('At least 1 competitor must remain selected for comparison.');
        return;
      }
      next = selectedIds.filter((item) => item !== id);
    } else {
      if (selectedIds.length >= 3) {
        toast.error('You can compare a maximum of 3 competitors at once.');
        return;
      }
      next = [...selectedIds, id];
    }
    setSelectedIds(next);
    router.replace(`/dashboard/projects/${projectId}/competitors/compare?ids=${next.join(',')}`);
  };

  const handleExportJSON = () => {
    if (!comparison) return;
    const blob = new Blob([JSON.stringify(comparison, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `competitor-comparison-${project?.name || 'report'}.json`;
    a.click();
    toast.success('Downloaded Competitor Comparison JSON');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 selection:bg-indigo-500 selection:text-white">
      {/* Sticky Header */}
      <div className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-6 lg:px-10 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              <Link href={`/dashboard/projects/${projectId}/competitors`} className="hover:text-slate-900 transition-colors">
                Competitors
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-bold text-slate-900">Compare</span>
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href={`/dashboard/projects/${projectId}/competitors`}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                title="Back to Competitors"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600" />
              </Link>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Side-by-Side Competitor Comparison</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8">
        {isLoading && !comparison ? (
          <LoadingState message="Synthesizing multi-competitor comparison matrix..." />
        ) : (
          <CompetitorComparisonWorkspace
            comparison={comparison}
            allCompetitors={allCompetitors}
            selectedIds={selectedIds}
            onToggleCompetitor={handleToggleCompetitor}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
}
