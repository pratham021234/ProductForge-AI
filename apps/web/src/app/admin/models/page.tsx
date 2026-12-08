'use client';

import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function AdminModelsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Platform Admin · ML &amp; AI Models
      </h1>
      <FeatureUnavailableState
        title="Global Model Governance"
        description="Platform-level ML model promotion and AI gateway model routing endpoints are scheduled for Phase 3/5."
        phaseLabel="Scheduled for Phase 3/5"
      />
    </div>
  );
}
