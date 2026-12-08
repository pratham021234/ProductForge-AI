import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyRoadmapSprintsRedirect() {
  return <LegacyRedirect projectSubpath="/roadmap" defaultQuery={{ tab: 'sprints' }} />;
}
