import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyArchitectureDiagramsRedirect() {
  return <LegacyRedirect projectSubpath="/architecture" defaultQuery={{ tab: 'diagrams' }} />;
}
