'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useCustomerResearch } from '@/hooks/useCustomerResearch';
import { CustomerJourneyWorkspace } from '@/components/research/CustomerJourneyWorkspace';
import { ArrowLeft, Loader2, GitCompare, Download } from 'lucide-react';

export default function CustomerJourneyPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: research, isLoading } = useCustomerResearch(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Customer Journey Experience...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <Link
              href={`/dashboard/projects/${projectId}/research`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Customer Research
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Customer Lifecycle Journey
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              9-stage lifecycle map tracking behavioral dropoff triggers and high-impact conversion opportunities.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/dashboard/projects/${projectId}/research/compare`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <GitCompare className="w-3.5 h-3.5 text-indigo-600" />
              Compare Personas
            </Link>
          </div>
        </div>

        {/* Customer Journey Suite */}
        <CustomerJourneyWorkspace journeys={research?.user_journeys} />
      </div>
    </div>
  );
}
