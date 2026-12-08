import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyArchitectureSchemaRedirect() {
  return <LegacyRedirect projectSubpath="/architecture" defaultQuery={{ tab: 'schema' }} />;
}
