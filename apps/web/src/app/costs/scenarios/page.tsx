'use client';

import React from 'react';
import Link from 'next/link';
import { ScenarioComparisonEngine } from '@/components/costs/ScenarioComparisonEngine';
import { useCostData } from '@/features/costs/api';
import { useCostStore } from '@/stores/cost-store';
import { ArrowLeft, Loader2, TrendingUp } from 'lucide-react';

export default function StandaloneScenariosPage() {
  const projectId = 'default-project-id';
  const { data: costData, isLoading } = useCostData(projectId);
  const { selectedScenarioId, setSelectedScenarioId } = useCostStore();

  if (isLoading || !costData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/costs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Cost Center
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Scenario Comparison Matrix</h1>
        <p className="text-xs text-slate-500">Compare Bootstrapped, Seed Startup, and Enterprise Scale budget allocations.</p>
      </div>
      <ScenarioComparisonEngine
        scenarios={costData.scenarios || []}
        selectedScenarioId={selectedScenarioId}
        onSelectScenario={setSelectedScenarioId}
      />
    </div>
  );
}
