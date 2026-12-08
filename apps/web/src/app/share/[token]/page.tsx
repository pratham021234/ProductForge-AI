'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, getApiErrorMessage } from '@/lib/api';
import ReportLayout from '@/components/reports/ReportLayout';
import ExecutiveSummarySection from '@/components/reports/sections/ExecutiveSummarySection';
import ValidationSection from '@/components/reports/sections/ValidationSection';
import CompetitorSection from '@/components/reports/sections/CompetitorSection';
import CustomerSection from '@/components/reports/sections/CustomerSection';
import MVPSection from '@/components/reports/sections/MVPSection';
import RoadmapSection from '@/components/reports/sections/RoadmapSection';
import ArchitectureSection from '@/components/reports/sections/ArchitectureSection';
import CostSection from '@/components/reports/sections/CostSection';
import PredictionSection from '@/components/reports/sections/PredictionSection';
import { ShieldCheck, Download, Printer } from 'lucide-react';

export default function SharedReportPage() {
  const { token } = useParams();
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await api.get(`/share/${token}`);
        setReport(data);
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 410) {
          setError('This share link has expired. Request a new link from the report owner.');
        } else if (status === 404) {
          setError('This share link is invalid or has been revoked.');
        } else {
          setError(getApiErrorMessage(err, 'Failed to load shared report.'));
        }
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchReport();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md w-full space-y-3">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
            !
          </div>
          <h2 className="text-xl font-black text-slate-900">Access Restricted</h2>
          <p className="text-slate-500 text-xs">{error || 'Report not found'}</p>
        </div>
      </div>
    );
  }

  const sections = report.sections || {};
  const execAnalysis = report.executive_analysis;
  const project = { id: '', name: report.name || 'Shared Venture Brief' };

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          body { background: white !important; }
          nav, header, aside, button, .no-print { display: none !important; }
          main { margin: 0 !important; padding: 0 !important; width: 100% !important; max-width: 100% !important; }
          .shadow-xl, .shadow-sm { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `,
        }}
      />

      <div className="no-print bg-slate-900 text-white px-4 py-2 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ProductForge AI — Verified Stakeholder Memo (Read-Only)</span>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg text-white font-bold transition-colors"
        >
          <Printer className="w-3.5 h-3.5" /> Print / Save PDF
        </button>
      </div>

      <ReportLayout
        project={project}
        report={report}
        executiveAnalysis={execAnalysis}
        onRegenerate={() => {}}
        isGenerating={false}
      >
        <div className="space-y-16 pb-24">
          <ExecutiveSummarySection analysis={execAnalysis} onGenerate={() => {}} isGenerating={false} />
          <ValidationSection sectionData={sections.idea_validation} onRegenerate={() => {}} isGenerating={false} />
          <CompetitorSection sectionData={sections.competitor_intelligence} onRegenerate={() => {}} isGenerating={false} />
          <CustomerSection sectionData={sections.customer_research} onRegenerate={() => {}} isGenerating={false} />
          <MVPSection sectionData={sections.mvp_strategy} onRegenerate={() => {}} isGenerating={false} />
          <RoadmapSection sectionData={sections.roadmap || sections.product_roadmap} onRegenerate={() => {}} isGenerating={false} />
          <ArchitectureSection sectionData={sections.technical_architecture} onRegenerate={() => {}} isGenerating={false} />
          <CostSection sectionData={sections.cost_estimation} onRegenerate={() => {}} isGenerating={false} />
          <PredictionSection sectionData={sections.startup_prediction} onRegenerate={() => {}} isGenerating={false} />
        </div>

        <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-xs text-slate-400">
          Generated with ProductForge AI Platform
        </footer>
      </ReportLayout>
    </>
  );
}
