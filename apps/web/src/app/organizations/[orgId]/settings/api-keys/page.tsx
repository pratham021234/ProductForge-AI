'use client';

import { useParams } from 'next/navigation';
import { OrgSettingsTabs } from '@/components/organizations/OrgSettingsTabs';
import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function OrganizationApiKeysPage() {
  const params = useParams();
  const orgId = String(params?.orgId || '');

  return (
    <div className="space-y-8 max-w-4xl">
      <OrgSettingsTabs orgId={orgId} />
      <FeatureUnavailableState
        title="Organization API Keys"
        description="Scoped tenant API key provisioning, key rotation, and X-API-Key authentication are not yet enabled in the backend API."
        phaseLabel="Scheduled for Phase 5"
        backHref={`/organizations/${orgId}/settings`}
        backLabel="Back to Organization Settings"
      />
    </div>
  );
}
