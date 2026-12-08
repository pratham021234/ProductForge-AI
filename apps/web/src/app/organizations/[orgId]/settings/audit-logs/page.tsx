'use client';

import { useParams } from 'next/navigation';
import { OrgSettingsTabs } from '@/components/organizations/OrgSettingsTabs';
import { FeatureUnavailableState } from '@/components/ui/FeatureUnavailableState';

export default function OrganizationAuditLogsPage() {
  const params = useParams();
  const orgId = String(params?.orgId || '');

  return (
    <div className="space-y-8 max-w-4xl">
      <OrgSettingsTabs orgId={orgId} />
      <FeatureUnavailableState
        title="Organization Audit Log Viewer"
        description="Security and workflow mutations are recorded in PostgreSQL audit_logs; the tenant-scoped audit log query API is scheduled for a later phase."
        phaseLabel="Scheduled for Phase 5"
        backHref={`/organizations/${orgId}/settings`}
        backLabel="Back to Organization Settings"
      />
    </div>
  );
}
