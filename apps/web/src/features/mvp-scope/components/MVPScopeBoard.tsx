import React from 'react';
import { MVPScope, ScopeFeatureDecision } from '../types';
import { useUpdateFeatureDecision } from '../api';
import { Info } from 'lucide-react';

const COLUMNS = [
  { id: 'Build Now', title: 'Build Now', color: 'bg-indigo-50 border-indigo-200 text-indigo-900', badge: 'bg-indigo-100 text-indigo-700' },
  { id: 'Build Later', title: 'Build Later', color: 'bg-gray-50 border-gray-200 text-gray-800', badge: 'bg-gray-200 text-gray-700' },
  { id: "Don't Build", title: "Don't Build", color: 'bg-red-50 border-red-100 text-red-900', badge: 'bg-red-100 text-red-700' },
];

export function MVPScopeBoard({ scope, projectId }: { scope: MVPScope, projectId: string }) {
  const updateDecision = useUpdateFeatureDecision(projectId);

  const handleDragStart = (e: React.DragEvent, featureId: string) => {
    e.dataTransfer.setData('feature_id', featureId);
  };

  const handleDrop = (e: React.DragEvent, decision: 'Build Now' | 'Build Later' | "Don't Build") => {
    const id = e.dataTransfer.getData('feature_id');
    if (id) {
      updateDecision.mutate({ featureId: id, payload: { decision } });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // enable drop
  };

  const getFeatures = (decision: string) => {
    if (decision === 'Build Now') return scope.build_now;
    if (decision === 'Build Later') return scope.build_later;
    return scope.dont_build;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {COLUMNS.map(col => {
        const items = getFeatures(col.id);
        
        return (
          <div 
            key={col.id} 
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id as any)}
            className={`flex flex-col border rounded-xl min-h-[500px] p-3 transition-colors ${col.color}`}
          >
            <div className="font-bold text-sm uppercase tracking-wide mb-4 px-2 flex justify-between items-center">
              {col.title} <span className={`px-2.5 py-0.5 rounded-full text-xs ${col.badge}`}>{items.length}</span>
            </div>
            
            <div className="flex-1 space-y-3">
              {items.map(item => (
                <div 
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.feature_id)}
                  className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-move hover:shadow-md hover:border-indigo-300 transition-all group"
                >
                  <h4 className="font-bold text-gray-900 text-sm mb-1">{item.feature_name}</h4>
                  
                  <div className="flex flex-wrap gap-1.5 my-2">
                    {item.rice_score !== undefined && (
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">RICE: {item.rice_score.toFixed(0)}</span>
                    )}
                    {item.ice_score !== undefined && (
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">ICE: {item.ice_score.toFixed(0)}</span>
                    )}
                    {item.moscow_category && (
                      <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{item.moscow_category}</span>
                    )}
                    {item.complexity && (
                      <span className="text-[10px] font-bold bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">Effort: {item.complexity.toUpperCase()}</span>
                    )}
                  </div>
                  
                  <div className="mt-3 text-xs text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100 leading-relaxed group-hover:bg-indigo-50 group-hover:text-indigo-900 transition-colors">
                    <span className="font-bold block mb-0.5 flex items-center gap-1">
                      <Info className="w-3 h-3" /> AI Reasoning
                    </span>
                    {item.reason}
                  </div>
                </div>
              ))}
              
              {items.length === 0 && (
                <div className="text-center p-6 border-2 border-dashed border-gray-300/50 rounded-xl text-sm text-gray-400 font-medium h-32 flex items-center justify-center">
                  Drop features here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
