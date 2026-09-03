import React from 'react';
import { Map as MapIcon, ChevronRight } from 'lucide-react';

export function UnifiedJourneyMap({ journey }: { journey?: Record<string, any> }) {
  if (!journey || !journey.stages || journey.stages.length === 0) return null;

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <MapIcon className="w-5 h-5 text-indigo-600" /> Customer Journey Map
      </h3>
      
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm overflow-x-auto">
        {/* Desktop Horizontal View */}
        <div className="hidden lg:flex gap-6 min-w-max pb-4">
          {journey.stages.map((stage: any, index: number) => (
            <div key={index} className="w-80 shrink-0">
              <div className="flex items-center mb-4 relative">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center z-10 shadow-sm ring-4 ring-white">
                  {index + 1}
                </div>
                {index < journey.stages.length - 1 && (
                  <div className="absolute left-8 right-[-24px] h-0.5 bg-indigo-100 top-1/2 -translate-y-1/2"></div>
                )}
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-3">{stage.stage_name}</h4>
              <div className="space-y-4">
                {stage.goals?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Goals</h5>
                    <ul className="space-y-1">
                      {stage.goals.map((g: string, i: number) => <li key={i} className="text-xs text-gray-700 flex gap-1"><span className="text-indigo-400 mt-0.5">•</span><span>{g}</span></li>)}
                    </ul>
                  </div>
                )}
                {stage.actions?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Actions</h5>
                    <ul className="space-y-1">
                      {stage.actions.map((a: string, i: number) => <li key={i} className="text-xs text-gray-700 flex gap-1"><span className="text-indigo-400 mt-0.5">•</span><span>{a}</span></li>)}
                    </ul>
                  </div>
                )}
                {stage.pain_points?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Pain Points</h5>
                    <ul className="space-y-1">
                      {stage.pain_points.map((p: string, i: number) => <li key={i} className="text-xs text-red-700 flex gap-1"><span className="text-red-400 mt-0.5">•</span><span>{p}</span></li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Vertical View */}
        <div className="lg:hidden relative pl-4">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-indigo-100"></div>
          <div className="space-y-8">
            {journey.stages.map((stage: any, index: number) => (
              <div key={index} className="relative flex flex-col pl-12">
                <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center z-10 shadow-sm ring-4 ring-white">
                  {index + 1}
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-3">{stage.stage_name}</h4>
                <div className="space-y-4">
                  {stage.goals?.length > 0 && (
                    <div>
                      <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Goals</h5>
                      <ul className="space-y-1">
                        {stage.goals.map((g: string, i: number) => <li key={i} className="text-xs text-gray-700 flex gap-1"><span className="text-indigo-400 mt-0.5">•</span><span>{g}</span></li>)}
                      </ul>
                    </div>
                  )}
                  {stage.actions?.length > 0 && (
                    <div>
                      <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Actions</h5>
                      <ul className="space-y-1">
                        {stage.actions.map((a: string, i: number) => <li key={i} className="text-xs text-gray-700 flex gap-1"><span className="text-indigo-400 mt-0.5">•</span><span>{a}</span></li>)}
                      </ul>
                    </div>
                  )}
                  {stage.pain_points?.length > 0 && (
                    <div>
                      <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Pain Points</h5>
                      <ul className="space-y-1">
                        {stage.pain_points.map((p: string, i: number) => <li key={i} className="text-xs text-red-700 flex gap-1"><span className="text-red-400 mt-0.5">•</span><span>{p}</span></li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
