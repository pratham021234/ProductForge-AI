import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function DashboardPersonasRedirect() {
  return <LegacyRedirect projectSubpath="/research" defaultQuery={{ tab: 'personas' }} />;
}
