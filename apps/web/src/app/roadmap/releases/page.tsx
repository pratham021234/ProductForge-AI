import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyRoadmapReleasesRedirect() {
  return <LegacyRedirect projectSubpath="/roadmap" defaultQuery={{ tab: 'releases' }} />;
}
