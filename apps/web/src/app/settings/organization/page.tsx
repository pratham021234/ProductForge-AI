import { LegacyRedirect } from '@/components/routing/LegacyRedirect';

export default function LegacyOrgSettingsRedirect() {
  return <LegacyRedirect organizationSubpath="/settings" />;
}
