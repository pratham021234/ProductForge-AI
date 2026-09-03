'use client';

import React from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { Calendar, Circle, Clock } from 'lucide-react';

interface RoadmapSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function RoadmapSection({ sectionData, onRegenerate, isGenerating }: RoadmapSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="roadmap" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Roadmap</h2>
        <EmptyState 
          title="Roadmap Unavailable"
          description="The roadmap requires completion of MVP planning and release strategy."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { releases = [] } = data;

  return (
    <SectionContainer
      id="roadmap"
      title="Product Roadmap"
      sectionKey="roadmap"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      <div className="relative border-l-2 border-indigo-200 ml-4 pl-8 space-y-12 py-4">
        {releases.map((release: any, rIdx: number) => (
          <div key={rIdx} className="relative">
            <span className="absolute -left-[43px] top-1 w-6 h-6 rounded-full bg-indigo-100 border-2 border-indigo-600 flex items-center justify-center">
              <Calendar className="w-3 h-3 text-indigo-600" />
            </span>
            
            <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
              <div className="bg-gray-50 border-b px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    {release.name || `Phase ${rIdx + 1}`}
                  </h3>
                  {release.description && <p className="text-sm text-gray-500 mt-1">{release.description}</p>}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-full border shadow-sm shrink-0">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{release.timeline || 'TBD'}</span>
                </div>
              </div>
              
              <div className="p-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">Key Objectives & Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {release.objectives?.map((obj: any, idx: number) => (
                    <div key={idx} className="flex gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <Circle className="w-2 h-2 text-indigo-500 mt-1.5 shrink-0" fill="currentColor" />
                      <div>
                        <span className="text-sm font-semibold text-gray-900 block">{typeof obj === 'string' ? obj : obj.name}</span>
                        {typeof obj === 'object' && obj.description && (
                          <span className="text-xs text-gray-600 mt-1 block">{obj.description}</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!release.objectives || release.objectives.length === 0) && (
                    <p className="text-sm text-gray-500 italic">No specific objectives defined for this phase.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </SectionContainer>
  );
}
