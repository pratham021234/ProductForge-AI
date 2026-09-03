'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProjects, useProjectActions } from '@/hooks/useProjects';

export default function ProjectsListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  
  const { data, isLoading } = useProjects({ search, project_status: status });
  const actions = useProjectActions();

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
        <Link 
          href="/dashboard/projects/new" 
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium"
        >
          New Project
        </Link>
      </div>

      <div className="mb-6 flex gap-4">
        <input 
          type="text" 
          placeholder="Search projects..." 
          className="border rounded-md px-3 py-2 w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select 
          className="border rounded-md px-3 py-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Researching">Researching</option>
          <option value="Planning">Planning</option>
          <option value="Building">Building</option>
          <option value="Launched">Launched</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading projects...</div>
      ) : data?.items?.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow border border-dashed border-gray-300">
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No projects found</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new project.</p>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Industry</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data?.items?.map((project: any) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/dashboard/projects/${project.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-900">
                      {project.name}
                    </Link>
                    {project.is_archived && <span className="ml-2 inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">Archived</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.industry}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(project.updated_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    <Link href={`/dashboard/projects/${project.id}/edit`} className="text-indigo-600 hover:text-indigo-900">Edit</Link>
                    <button onClick={() => actions.duplicate.mutate(project.id)} className="text-gray-600 hover:text-gray-900">Duplicate</button>
                    {!project.is_archived ? (
                      <button onClick={() => actions.archive.mutate(project.id)} className="text-yellow-600 hover:text-yellow-900">Archive</button>
                    ) : (
                      <button onClick={() => actions.restore.mutate(project.id)} className="text-green-600 hover:text-green-900">Restore</button>
                    )}
                    <button onClick={() => { if(confirm('Are you sure?')) actions.remove.mutate(project.id) }} className="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
