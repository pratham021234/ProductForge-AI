import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyRoadmapMilestonesRedirect() {
  return <LegacyRedirect projectSubpath="/roadmap" defaultQuery={{ tab: 'milestones' }} />;
}
