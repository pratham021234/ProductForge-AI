import React from 'react';
import { Module5FeaturePRD } from '../types';
import { FileText, Trash2, ArrowRight } from 'lucide-react';
import { useDeleteModule5PRD } from '../api';

interface PRDListProps {
  prds: Module5FeaturePRD[];
  onSelect: (id: string) => void;
  projectId: string;
}

export function PRDList({ prds, onSelect, projectId }: PRDListProps) {
  const deleteMutation = useDeleteModule5PRD(projectId);

  if (!prds || prds.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-gray-900 font-bold mb-1">No PRDs Generated</h3>
        <p className="text-gray-500 text-sm">Select a feature to generate its first PRD.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="px-6 py-4">Feature Name</th>
              <th className="px-6 py-4">Version</th>
              <th className="px-6 py-4">Last Updated</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {prds.map((prd) => (
              <tr key={prd.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    {prd.feature_name}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs font-bold">
                    v{prd.generation_version}.0
                  </span>
                </td>
                <td className="px-6 py-4">
                  {new Date(prd.updated_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => onSelect(prd.id)}
                      className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      View <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this PRD?')) {
                          deleteMutation.mutate(prd.id);
                        }
                      }}
                      className="text-gray-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
