import React from 'react';
import { FeatureGroup } from '../types';
import { Edit3, Trash2, Plus, Layers } from 'lucide-react';
import { useMVPUIStore } from '../store/uiStore';
import { useDeleteFeatureGroup } from '../api';
import { FeatureList } from './FeatureList';

export function FeatureGroupCard({ group, projectId }: { group: FeatureGroup, projectId: string }) {
  const { openEditGroupModal, openAddFeatureModal } = useMVPUIStore();
  const deleteGroup = useDeleteFeatureGroup(projectId);

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete the group "${group.name}"? This will delete all features inside it.`)) {
      deleteGroup.mutate(group.id);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
            {group.description && <p className="text-xs text-gray-500 mt-0.5">{group.description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => openAddFeatureModal(group.id)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Add Feature">
            <Plus className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-gray-200 mx-1"></div>
          <button onClick={() => openEditGroupModal(group)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
            <Edit3 className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <FeatureList features={group.features} projectId={projectId} />
      
      <button 
        onClick={() => openAddFeatureModal(group.id)}
        className="w-full mt-4 py-2 border-2 border-dashed border-gray-200 text-gray-500 rounded-lg text-sm font-medium hover:border-indigo-300 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" /> Add Feature
      </button>
    </div>
  );
}
