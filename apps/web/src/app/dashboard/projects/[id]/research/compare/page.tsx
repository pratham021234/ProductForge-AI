'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  useCustomerResearch,
  usePersonaComparison,
} from '@/hooks/useCustomerResearch';
import { PersonaComparisonWorkspace } from '@/components/research/PersonaComparisonWorkspace';
import { ArrowLeft, Loader2, GitCompare, Map as MapIcon, Plus } from 'lucide-react';

export default function PersonaComparePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params.id as string;

  const urlIds = searchParams.get('ids')?.split(',').filter(Boolean) || [];
  const [selectedIds, setSelectedIds] = useState<string[]>(urlIds);

  const { data: research, isLoading: isResearchLoading } = useCustomerResearch(projectId);
  const {
    data: comparison,
    isLoading: isCompareLoading,
  } = usePersonaComparison(projectId, selectedIds.length > 0 ? selectedIds : undefined);

  const allPersonas = research?.personas || [];

  const handleTogglePersona = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) {
        alert('You need at least 2 personas selected for comparison.');
        return;
      }
      setSelectedIds(selectedIds.filter((pId) => pId !== id));
    } else {
      if (selectedIds.length >= 4) {
        alert('You can compare a maximum of 4 personas simultaneously.');
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  const isLoading = isResearchLoading || isCompareLoading;

  if (isLoading && !comparison) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Calculating Multi-Persona Radar & Behavioral Alignment...</p>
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
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Persona Comparison & Strategy Suite
              </h1>
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-200">
                Multi-Dimensional Profiling
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Cross-examine target roles, feature prioritization conflicts, behavioral radar profiles, and MVP positioning.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/dashboard/projects/${projectId}/research/journey`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
              Customer Journey
            </Link>
          </div>
        </div>

        {/* Persona Comparison Workspace */}
        <PersonaComparisonWorkspace
          comparison={comparison}
          allPersonas={allPersonas}
          selectedIds={selectedIds}
          onTogglePersona={handleTogglePersona}
          isLoading={isCompareLoading}
        />
      </div>
    </div>
  );
}
