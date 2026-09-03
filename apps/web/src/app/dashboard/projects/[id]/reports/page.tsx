'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useReports, useCreateReport } from '@/hooks/useReports';
import { useProject } from '@/hooks/useProjects';
import { useReportStore, ReportTab } from '@/stores/report-store';

// Modular Components
import { ReportDashboardOverview } from '@/components/reports/ReportDashboardOverview';
import { ReportTemplateSelector } from '@/components/reports/ReportTemplateSelector';
import { ReportActivityTimeline } from '@/components/reports/ReportActivityTimeline';
import { ReportAnalyticsDashboard } from '@/components/reports/ReportAnalyticsDashboard';
import CreateReportDialog from '@/components/reports/CreateReportDialog';

import {
  ArrowLeft,
  Loader2,
  FileText,
  LayoutDashboard,
  Layers,
  BarChart3,
  History,
  Sparkles,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MasterReportsPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: project } = useProject(projectId);
  const { data: reportsData, isLoading, error } = useReports(projectId);
  const createReport = useCreateReport();

  const { activeTab, setActiveTab, setSelectedTemplateId } = useReportStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const reports = reportsData?.items || [];

  const handleTemplateSelected = async (tmpl: any) => {
    try {
      await createReport.mutateAsync({
        projectId,
        data: {
          name: `${tmpl.name}`,
          title: tmpl.description,
          tags: [tmpl.category.toLowerCase().replace(/\s+/g, '-'), 'template'],
        },
      });
      toast.success(`Created new report from "${tmpl.name}" template!`);
      setActiveTab('overview');
    } catch {
      toast.error('Failed to create report from template.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Report Intelligence Center...</p>
      </div>
    );
  }

  const tabs: { id: ReportTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'overview', label: 'Report Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" />, badge: `${reports.length}` },
    { id: 'templates', label: 'Report Templates', icon: <Layers className="w-3.5 h-3.5" />, badge: '5 Ready' },
    { id: 'analytics', label: 'Report Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'timeline', label: 'Activity Audit Log', icon: <History className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <Link
              href={`/dashboard/projects/${projectId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Project Overview
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Report & Publishing Center
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                100% Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Consolidated product strategy memos, investor decks, executive summaries, and technical architecture reports.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Custom Report
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex space-x-1.5 bg-slate-200/70 p-1.5 rounded-2xl w-fit overflow-x-auto shadow-inner text-xs font-bold max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold ${
                    activeTab === tab.id ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Tab Body */}
        <div className="min-h-[600px]">
          {activeTab === 'overview' && (
            <ReportDashboardOverview
              projectId={projectId}
              reports={reports}
              onCreateReport={() => setIsCreateOpen(true)}
            />
          )}

          {activeTab === 'templates' && (
            <ReportTemplateSelector onSelectTemplate={handleTemplateSelected} />
          )}

          {activeTab === 'analytics' && <ReportAnalyticsDashboard />}

          {activeTab === 'timeline' && <ReportActivityTimeline />}
        </div>

        <CreateReportDialog
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          projectId={projectId}
        />
      </div>
    </div>
  );
}
