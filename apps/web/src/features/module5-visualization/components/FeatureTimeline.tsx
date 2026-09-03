import React from 'react';
import { VisFeature } from '../types';

export function FeatureTimeline({ features, onFeatureClick }: { features: VisFeature[], onFeatureClick: (f: VisFeature) => void }) {
  const sprints = ['Sprint 1', 'Sprint 2', 'Sprint 3'];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Release Timeline</h2>
        <p className="text-sm text-gray-500">Auto-generated sprint assignments based on effort.</p>
      </div>
      
      <div className="p-6 overflow-x-auto">
        <div className="flex gap-8 min-w-max">
          {sprints.map((sprint, idx) => {
            const sprintFeatures = features.filter(f => f.sprint_assignment === sprint);
            
            return (
              <div key={sprint} className="w-80 flex-shrink-0">
                <div className="flex items-center gap-3 mb-6 relative">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm z-10 border-4 border-white">
                    {idx + 1}
                  </div>
                  <h3 className="font-bold text-gray-900">{sprint}</h3>
                  {idx < sprints.length - 1 && (
                    <div className="absolute top-4 left-8 w-full h-[2px] bg-gray-200 z-0" style={{ width: 'calc(100% + 2rem)' }} />
                  )}
                </div>

                <div className="space-y-4">
                  {sprintFeatures.length > 0 ? sprintFeatures.map(feature => (
                    <div 
                      key={feature.id} 
                      onClick={() => onFeatureClick(feature)}
                      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
                    >
                      <h4 className="font-bold text-gray-900 text-sm mb-2 truncate">{feature.name}</h4>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">Effort: {feature.rice_effort}</span>
                        <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">RICE: {feature.rice_score.toFixed(1)}</span>
                      </div>
                    </div>
                  )) : (
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center">
                      <p className="text-sm text-gray-400">No features scheduled.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
