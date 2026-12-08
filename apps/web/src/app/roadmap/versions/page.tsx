import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyRoadmapVersionsRedirect() {
  return <LegacyRedirect projectSubpath="/roadmap" defaultQuery={{ tab: 'versions' }} />;
}
