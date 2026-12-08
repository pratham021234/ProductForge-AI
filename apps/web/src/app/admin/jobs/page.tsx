'use client';

import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function AdminJobsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Platform Admin · Background Jobs
      </h1>
      <FeatureUnavailableState
        title="ARQ Worker & Pipeline Queue Monitor"
        description="Live queue inspection and durable LangGraph job control endpoints are scheduled for Phase 4."
        phaseLabel="Scheduled for Phase 4"
      />
    </div>
  );
}
