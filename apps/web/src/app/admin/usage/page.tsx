'use client';

import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function AdminUsagePage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Platform Admin · Usage &amp; Metering
      </h1>
      <FeatureUnavailableState
        title="Platform Usage & Token Telemetry"
        description="Aggregated token accounting and tenant usage telemetry endpoints are scheduled for Phase 5."
        phaseLabel="Scheduled for Phase 5"
      />
    </div>
  );
}
