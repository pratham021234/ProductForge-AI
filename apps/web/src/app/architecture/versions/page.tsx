import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyArchitectureVersionsRedirect() {
  return <LegacyRedirect projectSubpath="/architecture" defaultQuery={{ tab: 'versions' }} />;
}
