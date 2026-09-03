import React from 'react';
import { ReleasePlan } from '../types';
import { Target, Flag, Layers, ArrowRight } from 'lucide-react';

export function ReleaseTimeline({ plan }: { plan: ReleasePlan }) {
  return (
    <div className="space-y-12">
      {plan.releases.map((release, index) => (
        <div key={release.id} className="relative">
          {/* Connecting line between versions */}
          {index !== plan.releases.length - 1 && (
            <div className="absolute left-6 top-16 bottom-[-3rem] w-0.5 bg-gray-200 z-0"></div>
          )}
          
          <div className="relative z-10 flex gap-6">
            <div className="flex-shrink-0 w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md border-4 border-white">
              v{release.version}
            </div>
            
            <div className="flex-1 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{release.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                    <Target className="w-4 h-4" /> {release.goal || "Core foundational release"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-600">
                    {release.features.length} Features
                  </span>
                  <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-600">
                    {release.sprints.length} Sprints
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Sprints Section */}
                  <div className="col-span-2 space-y-4">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2 mb-3">
                      <Layers className="w-4 h-4 text-indigo-500" /> Sprint Allocation
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {release.sprints.map(sprint => (
                        <div key={sprint.id} className="border border-gray-100 bg-gray-50/50 rounded-xl p-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">Sprint {sprint.sprint_number}</span>
                            <span className="text-xs font-medium text-gray-500">{sprint.duration_weeks} weeks</span>
                          </div>
                          <h5 className="font-bold text-gray-900 text-sm mb-1">{sprint.title}</h5>
                          <p className="text-xs text-gray-600 leading-relaxed">{sprint.objective}</p>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6">
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3">Features Included</h4>
                      <div className="flex flex-wrap gap-2">
                        {release.features.map(f => (
                          <div key={f.id} className="bg-white border border-gray-200 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-md shadow-sm flex items-center gap-2">
                            {f.feature_name}
                            <span className="text-[10px] bg-gray-100 text-gray-500 px-1 rounded">{f.estimated_effort}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Milestones Section */}
                  <div className="col-span-1 border-l border-gray-100 pl-6">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2 mb-4">
                      <Flag className="w-4 h-4 text-emerald-500" /> Key Milestones
                    </h4>
                    
                    <div className="space-y-6">
                      {release.milestones.map((m, idx) => (
                        <div key={m.id} className="relative">
                          {idx !== release.milestones.length - 1 && (
                            <div className="absolute left-1.5 top-5 bottom-[-1.5rem] w-px bg-emerald-200"></div>
                          )}
                          <div className="flex gap-3 items-start">
                            <div className="w-3 h-3 rounded-full bg-emerald-500 mt-1 shrink-0 shadow-sm border-2 border-white"></div>
                            <div>
                              <h5 className="text-sm font-bold text-gray-900 leading-tight">{m.title}</h5>
                              <p className="text-xs text-gray-500 mt-1">{m.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
