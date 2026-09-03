'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  useReport,
  useAggregateReport,
  useExecutiveAnalysis,
  useGenerateExecutiveAnalysis,
  useReportVersions,
} from '@/hooks/useReports';
import { useProject } from '@/hooks/useProjects';

import ReportLayout from '@/components/reports/ReportLayout';
import { ReportStickyToolbar } from '@/components/reports/ReportStickyToolbar';
import { ReportExportModal } from '@/components/reports/ReportExportModal';
import { ReportShareModal } from '@/components/reports/ReportShareModal';
import { VersionComparisonModal } from '@/components/reports/VersionComparisonModal';

import ExecutiveSummarySection from '@/components/reports/sections/ExecutiveSummarySection';
import ValidationSection from '@/components/reports/sections/ValidationSection';
import CompetitorSection from '@/components/reports/sections/CompetitorSection';
import CustomerSection from '@/components/reports/sections/CustomerSection';
import MVPSection from '@/components/reports/sections/MVPSection';
import RoadmapSection from '@/components/reports/sections/RoadmapSection';
import ArchitectureSection from '@/components/reports/sections/ArchitectureSection';
import CostSection from '@/components/reports/sections/CostSection';
import PredictionSection from '@/components/reports/sections/PredictionSection';
import { toast } from 'sonner';

export default function ReportDetailsPage() {
  const { id, reportId } = useParams();
  const projectId = id as string;
  const currentReportId = reportId as string;

  const { data: project } = useProject(projectId);
  const { data: report, isLoading: isReportLoading } = useReport(projectId, currentReportId);
  const { mutate: aggregate, isPending: isAggregating } = useAggregateReport();
  const { data: execAnalysis } = useExecutiveAnalysis(projectId, currentReportId);
  const { mutate: generateExec, isPending: isGeneratingExec } = useGenerateExecutiveAnalysis();
  const { data: versions } = useReportVersions(projectId, currentReportId);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isPresentation, setIsPresentation] = useState(false);

  if (isReportLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading Report Workspace...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Report Not Found</h2>
        <p className="text-slate-500 mb-6 max-w-md">
          The report you are looking for does not exist or you do not have access.
        </p>
        <Link
          href={`/dashboard/projects/${projectId}/reports`}
          className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition font-bold"
        >
          Back to Reports Center
        </Link>
      </div>
    );
  }

  const handleGenerate = () => {
    aggregate({ projectId, reportId: currentReportId });
    toast.success('Triggered multi-agent intelligence aggregation!');
  };

  const handleGenerateExecutiveAnalysis = () => {
    generateExec({ projectId, reportId: currentReportId });
    toast.success('Synthesizing executive decision & opportunity score...');
  };

  const sections = report.sections || {};

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          body { background: white !important; }
          nav, header, aside, button, .sticky { display: none !important; }
          main { margin: 0 !important; padding: 0 !important; width: 100% !important; max-width: 100% !important; }
          .shadow-xl, .shadow-sm { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `,
        }}
      />

      <ReportLayout
        project={project}
        report={report}
        executiveAnalysis={execAnalysis}
        onRegenerate={handleGenerate}
        isGenerating={isAggregating}
      >
        <div className="space-y-12 pb-24">
          {/* Sticky Toolbar */}
          <ReportStickyToolbar
            projectId={projectId}
            reportId={currentReportId}
            reportName={report.name}
            currentVersion={report.current_version}
            isGenerating={isAggregating}
            onRegenerate={handleGenerate}
            onExport={() => setIsExportOpen(true)}
            onShare={() => setIsShareOpen(true)}
            onCompare={() => setIsCompareOpen(true)}
            onTogglePresentation={() => setIsPresentation(!isPresentation)}
          />

          {/* Report Sections Stack */}
          <ExecutiveSummarySection
            analysis={execAnalysis}
            onGenerate={handleGenerateExecutiveAnalysis}
            isGenerating={isGeneratingExec}
          />

          <ValidationSection
            sectionData={sections.idea_validation}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <CompetitorSection
            sectionData={sections.competitor_intelligence}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <CustomerSection
            sectionData={sections.customer_research}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <MVPSection
            sectionData={sections.mvp_strategy}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <RoadmapSection
            sectionData={sections.roadmap || sections.product_roadmap}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <ArchitectureSection
            sectionData={sections.technical_architecture}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <CostSection
            sectionData={sections.cost_estimation}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />

          <PredictionSection
            sectionData={sections.startup_prediction}
            onRegenerate={handleGenerate}
            isGenerating={isAggregating}
          />
        </div>
      </ReportLayout>

      {/* Modals */}
      <ReportExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        projectId={projectId}
        reportId={currentReportId}
        reportName={report.name}
      />

      <ReportShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        projectId={projectId}
        reportId={currentReportId}
        reportName={report.name}
      />

      <VersionComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        versions={versions || []}
      />
    </>
  );
}
