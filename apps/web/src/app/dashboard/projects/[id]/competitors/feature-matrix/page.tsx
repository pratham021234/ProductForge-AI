'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, ArrowLeft, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';

import { useCompetitorAnalysis, useRegenerateCompetitorAnalysis } from '@/hooks/useCompetitors';
import { useProject } from '@/hooks/useProjects';
import { InteractiveFeatureMatrix } from '@/components/competitors/InteractiveFeatureMatrix';
import { LoadingState } from '@/components/ui/states';

export default function FeatureMatrixPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: project } = useProject(projectId);
  const { data: analysis, isLoading } = useCompetitorAnalysis(projectId);
  const regenerateMutation = useRegenerateCompetitorAnalysis(projectId);

  const handleRefresh = async () => {
    try {
      await regenerateMutation.mutateAsync();
      toast.success('Feature Matrix updated successfully!');
    } catch (err) {
      toast.error('Failed to regenerate feature matrix.');
    }
  };

  const features = analysis?.feature_matrix || [];
  const competitors = analysis?.competitors || [];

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
              <span className="font-bold text-slate-900">Feature Matrix</span>
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href={`/dashboard/projects/${projectId}/competitors`}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                title="Back to Competitors"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600" />
              </Link>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Interactive Feature Matrix</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={regenerateMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all disabled:opacity-50"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
              {regenerateMutation.isPending ? 'Updating...' : 'Regenerate Matrix'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8">
        {isLoading && features.length === 0 ? (
          <LoadingState message="Mapping feature parity across competitor landscape..." />
        ) : (
          <InteractiveFeatureMatrix
            features={features}
            competitors={competitors}
            projectName={project?.name || 'Your App'}
          />
        )}
      </div>
    </div>
  );
}
