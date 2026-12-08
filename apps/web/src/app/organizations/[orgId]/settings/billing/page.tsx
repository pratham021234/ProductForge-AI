'use client';

import { useParams } from 'next/navigation';
import { OrgSettingsTabs } from '@/components/organizations/OrgSettingsTabs';
import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function OrganizationBillingPage() {
  const params = useParams();
  const orgId = String(params?.orgId || '');

  return (
    <div className="space-y-8 max-w-4xl">
      <OrgSettingsTabs orgId={orgId} />
      <FeatureUnavailableState
        title="Subscription & AI Credit Billing"
        description="Stripe checkout, invoice management, and per-organization AI credit metering are not yet enabled in the backend API."
        phaseLabel="Scheduled for Phase 5"
        backHref={`/organizations/${orgId}/settings`}
        backLabel="Back to Organization Settings"
      />
    </div>
  );
}
