import React from 'react';
import { FeaturePrioritization } from '../types';
import { useUpdatePrioritization } from '../api';

const MOSCOW_CATEGORIES = ['Must Have', 'Should Have', 'Could Have', "Won't Have"];

export function MoscowBoard({ data, projectId }: { data: FeaturePrioritization[], projectId: string }) {
  const updatePrioritization = useUpdatePrioritization(projectId);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('feature_id', id);
  };

  const handleDrop = (e: React.DragEvent, category: string) => {
    const id = e.dataTransfer.getData('feature_id');
    if (id) {
      updatePrioritization.mutate({ featureId: id, payload: { moscow_category: category as any } });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
  };

  const getColStyles = (cat: string) => {
    switch (cat) {
      case 'Must Have': return 'bg-red-50 border-red-200 text-red-900';
      case 'Should Have': return 'bg-orange-50 border-orange-200 text-orange-900';
      case 'Could Have': return 'bg-blue-50 border-blue-200 text-blue-900';
      default: return 'bg-gray-50 border-gray-200 text-gray-900';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
      {MOSCOW_CATEGORIES.map(category => {
        const items = data.filter(d => d.moscow_category === category);
        return (
          <div 
            key={category} 
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, category)}
            className={`flex flex-col border rounded-xl min-h-[400px] p-3 transition-colors ${getColStyles(category)}`}
          >
            <div className="font-bold text-sm uppercase tracking-wide mb-3 px-2 flex justify-between">
              {category} <span className="bg-white/50 px-2 rounded-full">{items.length}</span>
            </div>
            <div className="flex-1 space-y-2">
              {items.map(item => (
                <div 
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 cursor-move hover:shadow-md hover:border-indigo-300 transition-all active:cursor-grabbing"
                >
                  <p className="font-medium text-gray-900 text-sm leading-tight">{item.feature_name}</p>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                    <span className="text-indigo-600">R: {item.rice_score.toFixed(0)}</span>
                    <span className="text-emerald-600">I: {item.ice_score.toFixed(0)}</span>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div className="text-center p-4 border-2 border-dashed border-gray-200 rounded-lg text-xs text-gray-400 font-medium h-full flex items-center justify-center">
                  Drop items here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
