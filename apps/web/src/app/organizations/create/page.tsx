import { redirect } from 'next/navigation';

export default function LegacyCreateOrganizationRedirect() {
  redirect('/organizations/new');
}
