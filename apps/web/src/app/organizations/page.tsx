'use client';

import { useOrganizations } from '@/hooks/useWorkspace';
import Link from 'next/link';

export default function OrganizationsPage() {
  const { data: orgs, isLoading } = useOrganizations();

  if (isLoading) return <div className="p-8">Loading organizations...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Organizations</h1>
        <Link 
          href="/organizations/create" 
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium"
        >
          Create Organization
        </Link>
      </div>

      {orgs?.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No organizations</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new organization.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {orgs?.map((org: any) => (
            <div key={org.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200 hover:border-indigo-500 transition-colors">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">{org.name}</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">{org.description || 'No description provided.'}</p>
                <div className="mt-4 flex items-center justify-between">
                   <Link href={`/organizations/${org.id}/settings`} className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                     Manage Settings &rarr;
                   </Link>
                   <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                     Active
                   </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
