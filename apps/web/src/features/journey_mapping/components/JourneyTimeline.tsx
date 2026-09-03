import React from 'react';
import { UserJourneyMap } from '../types';
import { JourneyStageCard } from './JourneyStageCard';
import { useLayoutStore } from '../store/layoutStore';
import { ArrowDown, ArrowRight } from 'lucide-react';

export function JourneyTimeline({ journey }: { journey: UserJourneyMap }) {
  const { currentLayout } = useLayoutStore();
  const stages = [...journey.stages].sort((a, b) => a.position - b.position);

  if (currentLayout === 'vertical') {
    return (
      <div className="relative pl-8 md:pl-0">
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-indigo-100 -translate-x-1/2"></div>
        <div className="md:hidden absolute left-4 top-0 bottom-0 w-0.5 bg-indigo-100"></div>

        <div className="space-y-12">
          {stages.map((stage, index) => (
            <div key={stage.id} className={`relative flex flex-col md:flex-row items-center ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
              <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center w-10 h-10 rounded-full bg-indigo-600 border-4 border-white shadow-sm z-10 text-white font-bold">
                {stage.position}
              </div>
              <div className="md:hidden absolute -left-8 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 border-2 border-white shadow-sm z-10 text-white font-bold text-sm">
                {stage.position}
              </div>

              <div className="w-full md:w-1/2 px-0 md:px-8">
                <JourneyStageCard stage={stage} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentLayout === 'horizontal') {
    return (
      <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-6 items-start">
        {stages.map((stage, index) => (
          <div key={stage.id} className="min-w-[320px] md:min-w-[400px] shrink-0 snap-center relative">
            <div className="flex items-center mb-6 relative">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white font-bold z-10 border-4 border-white shadow-sm">
                {stage.position}
              </div>
              {index < stages.length - 1 && (
                <div className="absolute left-10 right-[-24px] top-1/2 -translate-y-1/2 h-0.5 bg-indigo-200"></div>
              )}
            </div>
            <JourneyStageCard stage={stage} />
          </div>
        ))}
      </div>
    );
  }

  if (currentLayout === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stages.map(stage => (
          <JourneyStageCard key={stage.id} stage={stage} />
        ))}
      </div>
    );
  }

  // flow layout
  return (
    <div className="flex flex-col items-center gap-4">
      {stages.map((stage, index) => (
        <React.Fragment key={stage.id}>
          <div className="w-full max-w-3xl">
            <JourneyStageCard stage={stage} />
          </div>
          {index < stages.length - 1 && (
            <div className="text-indigo-300 py-2">
              <ArrowDown className="w-8 h-8" />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
