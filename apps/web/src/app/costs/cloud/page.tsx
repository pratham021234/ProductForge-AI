import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyCostsCloudRedirect() {
  return <LegacyRedirect projectSubpath="/costs" defaultQuery={{ tab: 'cloud' }} />;
}
