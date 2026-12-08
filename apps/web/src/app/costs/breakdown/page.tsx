import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyCostsBreakdownRedirect() {
  return <LegacyRedirect projectSubpath="/costs" defaultQuery={{ tab: 'breakdown' }} />;
}
