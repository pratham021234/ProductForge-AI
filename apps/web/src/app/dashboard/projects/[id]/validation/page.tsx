'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ChevronRight,
  Sparkles,
  RefreshCcw,
  GitCompare,
  Copy,
  Download,
  CheckCircle2,
  FileText,
  SlidersHorizontal,
  History,
  Activity,
  ArrowUpRight,
  Layers,
} from 'lucide-react';

import {
  useValidation,
  useAnalyzeValidation,
  useValidationVersions,
  useRestoreValidationVersion,
  useValidationComparison,
  useValidationTrends,
  ValidationVersionItem,
  RegenerateValidationRequest,
} from '@/hooks/useIdeaValidation';

import { ValidationConfidenceIndicator } from '@/components/validation/ValidationConfidenceIndicator';
import { ValidationScoreGrid } from '@/components/validation/ValidationScoreGrid';
import { ValidationTrendChart } from '@/components/validation/ValidationTrendChart';
import { ValidationHistoryTable } from '@/components/validation/ValidationHistoryTable';
import { ValidationComparisonPanel } from '@/components/validation/ValidationComparisonPanel';
import { ValidationVersionTimeline } from '@/components/validation/ValidationVersionTimeline';
import { ValidationRegenerationDialog } from '@/components/validation/ValidationRegenerationDialog';
import { ValidationProgressTracker } from '@/components/validation/ValidationProgressTracker';
import { ValidationInsightPanel } from '@/components/validation/ValidationInsightPanel';
import { LoadingState } from '@/components/ui/states';

export default function ValidationWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  // React Queries & Mutations
  const { data: validation, isLoading: isFetchingValidation, isError: isValidationFetchError } = useValidation(projectId);
  const { data: versionsData, isLoading: isFetchingVersions } = useValidationVersions(projectId, { page: 1, size: 20 });
  const { data: trendsData, isLoading: isFetchingTrends } = useValidationTrends(projectId);
  
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const { data: comparisonData, isLoading: isFetchingComparison } = useValidationComparison(projectId, selectedSourceId, selectedTargetId);

  const analyzeMutation = useAnalyzeValidation(projectId);
  const restoreMutation = useRestoreValidationVersion(projectId);

  // UI States
  const [isRegenDialogOpen, setIsRegenDialogOpen] = useState(false);
  const [isProgressTrackerOpen, setIsProgressTrackerOpen] = useState(false);
  const [regenError, setRegenError] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trends' | 'comparison' | 'timeline'>('dashboard');

  const handleStartRegeneration = async (req: RegenerateValidationRequest) => {
    setIsRegenDialogOpen(false);
    setIsProgressTrackerOpen(true);
    setRegenError(undefined);

    try {
      await analyzeMutation.mutateAsync(req);
      toast.success(`Successfully regenerated Version ${(validation?.current_version_number || 1) + 1}!`);
      setTimeout(() => {
        setIsProgressTrackerOpen(false);
      }, 1200);
    } catch (err: any) {
      setRegenError(err?.message || 'Failed to complete autonomous validation analysis.');
      toast.error('Validation regeneration failed.');
    }
  };

  const handleRestoreVersion = async (version: ValidationVersionItem) => {
    if (!confirm(`Are you sure you want to restore Version ${version.version_number} as the active validation?`)) return;
    try {
      await restoreMutation.mutateAsync({ versionId: version.id });
      toast.success(`Restored Version ${version.version_number} as active master.`);
    } catch (err: any) {
      toast.error('Failed to restore version snapshot.');
    }
  };

  const handleCompareClick = (version: ValidationVersionItem) => {
    setSelectedTargetId(version.id);
    setActiveTab('comparison');
    const compElement = document.getElementById('comparison-section');
    if (compElement) {
      compElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const exportDossier = () => {
    if (!validation) return;
    const jsonStr = JSON.stringify(validation, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `validation-dossier-v${validation.current_version_number}.json`;
    a.click();
    toast.success('Downloaded Validation Dossier JSON');
  };

  if (isFetchingValidation && !validation) {
    return <LoadingState message="Synthesizing Idea Validation Intelligence..." />;
  }

  const versions = versionsData?.items || validation?.recent_versions || [];
  const metrics = validation?.score_breakdown?.metrics || [];

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 selection:bg-indigo-500 selection:text-white">
      {/* Sticky Top Header Bar */}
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
                Project Workspace
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-bold text-slate-900">Idea Validation</span>
            </nav>

            <div className="flex items-center gap-3">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Idea Validation Engine</h1>
              {validation && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                  Version {validation.current_version_number} Active
                </span>
              )}
            </div>
          </div>

          {/* Right: Confidence Badge & Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <ValidationConfidenceIndicator
              confidenceScore={validation?.confidence_score}
              mode="standard"
            />

            <button
              onClick={exportDossier}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
              title="Export Full Validation Dossier"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>

            <button
              onClick={() => setIsRegenDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 shadow-sm transition-all hover:shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Regenerate Assessment
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8 space-y-8">
        {/* Navigation Section Switcher */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs max-w-fit">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Score Dashboard
          </button>
          <button
            onClick={() => setActiveTab('trends')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'trends'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Trend Analytics
          </button>
          <button
            onClick={() => setActiveTab('comparison')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'comparison'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            Comparison Center
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'timeline'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Version History ({versions.length})
          </button>
        </div>

        {/* TAB 1: SCORE DASHBOARD */}
        {(activeTab === 'dashboard' || activeTab === 'trends') && (
          <section className="space-y-8 animate-in fade-in duration-300">
            {/* Section 1: 6 Interactive Score Cards */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">Interactive Validation Score Metrics</h2>
                  <p className="text-xs text-slate-500">Real-time calibration across 6 viability dimensions</p>
                </div>
              </div>
              <ValidationScoreGrid metrics={metrics} isLoading={isFetchingValidation} />
            </div>

            {/* Section 2: AI Strategic Insights */}
            <ValidationInsightPanel
              executiveSummary={validation?.executive_summary}
              strengths={validation?.strengths}
              risks={validation?.risks}
              suggestions={validation?.suggestions}
            />
          </section>
        )}

        {/* TAB 2: TREND ANALYTICS */}
        {(activeTab === 'trends' || activeTab === 'dashboard') && (
          <section id="trends-section" className="space-y-4 animate-in fade-in duration-300">
            <ValidationTrendChart trends={trendsData || validation?.trends} isLoading={isFetchingTrends} />
          </section>
        )}

        {/* TAB 3: COMPARISON CENTER */}
        {(activeTab === 'comparison' || activeTab === 'dashboard') && (
          <section id="comparison-section" className="space-y-4 animate-in fade-in duration-300">
            <ValidationComparisonPanel
              comparison={comparisonData}
              allVersions={versions}
              sourceId={selectedSourceId || undefined}
              targetId={selectedTargetId || undefined}
              onSelectSource={(id) => setSelectedSourceId(id)}
              onSelectTarget={(id) => setSelectedTargetId(id)}
              isLoading={isFetchingComparison}
            />
          </section>
        )}

        {/* TAB 4: VERSION HISTORY & TIMELINE */}
        {(activeTab === 'timeline' || activeTab === 'dashboard') && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-2">
              <ValidationHistoryTable
                versions={versions}
                currentVersionNumber={validation?.current_version_number}
                onRestore={handleRestoreVersion}
                onCompare={handleCompareClick}
                isRestoring={restoreMutation.isPending}
              />
            </div>
            <div>
              <ValidationVersionTimeline
                versions={versions}
                currentVersionNumber={validation?.current_version_number}
                onSelectVersion={(v) => handleCompareClick(v)}
              />
            </div>
          </section>
        )}
      </div>

      {/* Regeneration Modal Dialog */}
      <ValidationRegenerationDialog
        isOpen={isRegenDialogOpen}
        onClose={() => setIsRegenDialogOpen(false)}
        onSubmit={handleStartRegeneration}
        isSubmitting={analyzeMutation.isPending}
        initialValues={{
          idea_title: '',
          industry: 'SaaS',
        }}
      />

      {/* Live Agent Execution Progress Overlay */}
      <ValidationProgressTracker
        isOpen={isProgressTrackerOpen}
        onClose={() => setIsProgressTrackerOpen(false)}
        onRetry={() => {
          setIsProgressTrackerOpen(false);
          setIsRegenDialogOpen(true);
        }}
        isError={Boolean(regenError)}
        errorMessage={regenError}
      />
    </div>
  );
}
