'use client';

import { useParams } from 'next/navigation';
import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyOrgProjectWorkflowPage() {
  const { projectId } = useParams();
  return <LegacyRedirect targetPath={`/dashboard/projects/${String(projectId)}/workflow`} />;
}
