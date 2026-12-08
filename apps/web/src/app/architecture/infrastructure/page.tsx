import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyArchitectureInfraRedirect() {
  return <LegacyRedirect projectSubpath="/architecture" defaultQuery={{ tab: 'infrastructure' }} />;
}
