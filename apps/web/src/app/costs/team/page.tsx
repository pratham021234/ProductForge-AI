import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyCostsTeamRedirect() {
  return <LegacyRedirect projectSubpath="/costs" defaultQuery={{ tab: 'team' }} />;
}
