import React from 'react';
import Link from 'next/link';
import { Architecture } from '../types';
import { useArchitectureStore } from '../store';
import { MoreVertical, Edit2, Trash2, ExternalLink } from 'lucide-react';

export function ArchitectureTable({ architectures, projectId }: { architectures: Architecture[], projectId: string }) {
  const { openEditModal, openDeleteDialog } = useArchitectureStore();

  if (architectures.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">No Architectures Found</h3>
        <p className="text-gray-500">Create your first architecture iteration to start tracking system designs.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-left text-sm text-gray-600">
        <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-900 uppercase text-xs tracking-wider">
          <tr>
            <th className="px-6 py-4">Title</th>
            <th className="px-6 py-4">Version</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Last Updated</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {architectures.map((arch) => (
            <tr key={arch.id} className="hover:bg-gray-50 transition-colors group">
              <td className="px-6 py-4 font-bold text-gray-900">{arch.title}</td>
              <td className="px-6 py-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  {arch.version}
                </span>
              </td>
              <td className="px-6 py-4">
                {arch.is_active ? (
                  <span className="text-emerald-600 font-medium">Active</span>
                ) : (
                  <span className="text-gray-400 font-medium">Archived</span>
                )}
              </td>
              <td className="px-6 py-4">{new Date(arch.updated_at).toLocaleDateString()}</td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a href={`/dashboard/projects/${projectId}/architecture/${arch.id}`} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button onClick={() => openEditModal(arch)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => openDeleteDialog(arch)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
