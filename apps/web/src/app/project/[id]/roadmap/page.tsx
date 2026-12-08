'use client';

import { useParams } from 'next/navigation';
import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyProjectRoadmapPage() {
  const { id } = useParams();
  return <LegacyRedirect targetPath={`/dashboard/projects/${String(id)}/roadmap`} />;
}
