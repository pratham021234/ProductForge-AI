import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyCostsVersionsRedirect() {
  return <LegacyRedirect projectSubpath="/costs" defaultQuery={{ tab: 'versions' }} />;
}
