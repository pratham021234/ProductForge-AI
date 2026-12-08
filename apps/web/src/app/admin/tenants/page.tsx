'use client';

import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function AdminTenantsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Platform Admin · Tenants
      </h1>
      <FeatureUnavailableState
        title="Tenant Governance Console"
        description="Cross-tenant directory, plan overrides, and suspension controls require platform superadmin backend endpoints scheduled for Phase 5."
        phaseLabel="Scheduled for Phase 5"
      />
    </div>
  );
}
