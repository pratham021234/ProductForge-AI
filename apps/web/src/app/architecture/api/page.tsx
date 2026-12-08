import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyArchitectureApiRedirect() {
  return <LegacyRedirect projectSubpath="/architecture" defaultQuery={{ tab: 'api' }} />;
}
