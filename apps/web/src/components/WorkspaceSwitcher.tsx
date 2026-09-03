'use client';

import { useWorkspaceStore } from '../stores/workspace';
import { useOrganizations } from '../hooks/useWorkspace';
import Link from 'next/link';

export function WorkspaceSwitcher() {
  const { data: orgs, isLoading } = useOrganizations();
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  const setActiveWorkspace = useWorkspaceStore((state) => state.setActiveWorkspace);

  if (isLoading) return <div className="text-sm text-gray-500">Loading...</div>;

  const activeOrg = orgs?.find((o: any) => o.id === activeWorkspaceId) || orgs?.[0];

  return (
    <div className="relative inline-block text-left">
      <select 
        className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
        value={activeWorkspaceId || ''}
        onChange={(e) => {
            if (e.target.value === 'create_new') {
                window.location.href = '/organizations/create';
            } else {
                setActiveWorkspace(e.target.value);
            }
        }}
      >
        <option disabled value="">Select Workspace</option>
        {orgs?.map((org: any) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
        <option value="create_new">+ Create New Organization</option>
      </select>
    </div>
  );
}
