import React from 'react';
import { Feature } from '../types';
import { Edit2, Trash2, GripVertical } from 'lucide-react';
import { useMVPUIStore } from '../store/uiStore';
import { useDeleteFeature } from '../api';

export function FeatureCard({ feature, projectId }: { feature: Feature, projectId: string }) {
  const openEditModal = useMVPUIStore(s => s.openEditFeatureModal);
  const deleteFeature = useDeleteFeature(projectId);

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'low': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getEffortColor = (e?: string) => {
    if (!e) return 'bg-gray-50 text-gray-500 border-gray-200';
    if (e === 'xl' || e === 'l') return 'bg-purple-100 text-purple-700 border-purple-200';
    if (e === 'xs' || e === 's') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return 'bg-amber-100 text-amber-700 border-amber-200';
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this feature?')) {
      deleteFeature.mutate(feature.id);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all group relative">
      <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 cursor-grab text-gray-400 hover:text-gray-600 transition-opacity">
        <GripVertical className="w-4 h-4" />
      </div>
      
      <div className="pl-4">
        <div className="flex justify-between items-start mb-2">
          <h5 className="font-bold text-gray-900">{feature.title}</h5>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => openEditModal(feature)} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={handleDelete} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {feature.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">{feature.description}</p>
        )}
        
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getPriorityColor(feature.priority)}`}>
            {feature.priority} priority
          </span>
          {feature.estimated_effort && (
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getEffortColor(feature.estimated_effort)}`}>
              {feature.estimated_effort} effort
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
