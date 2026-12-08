import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyCostsScenariosRedirect() {
  return <LegacyRedirect projectSubpath="/costs" defaultQuery={{ tab: 'scenarios' }} />;
}
