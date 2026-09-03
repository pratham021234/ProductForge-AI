import React from 'react';
import { UserJourneyMap } from '../types';
import { LayoutList, Columns, AlignVerticalSpaceAround, AlignHorizontalSpaceAround, RefreshCw, Clock } from 'lucide-react';
import { useLayoutStore, JourneyLayout } from '../store/layoutStore';
import { useRegenerateJourney } from '../api';
import { formatDistanceToNow } from 'date-fns';

interface JourneyHeaderProps {
  journey: UserJourneyMap;
  isRegenerating: boolean;
  onRegenerate: () => void;
}

export function JourneyHeader({ journey, isRegenerating, onRegenerate }: JourneyHeaderProps) {
  const { currentLayout, setLayout } = useLayoutStore();

  const layoutOptions: { id: JourneyLayout; icon: React.ElementType; label: string }[] = [
    { id: 'vertical', icon: AlignVerticalSpaceAround, label: 'Vertical Timeline' },
    { id: 'horizontal', icon: AlignHorizontalSpaceAround, label: 'Horizontal Timeline' },
    { id: 'card', icon: Columns, label: 'Card Grid' },
    { id: 'flow', icon: LayoutList, label: 'Process Flow' },
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">User Journey Mapping</h1>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            Last generated {formatDistanceToNow(new Date(journey.updated_at))} ago
          </span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
            {journey.stages.length} Stages
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
          {layoutOptions.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                onClick={() => setLayout(opt.id)}
                title={opt.label}
                className={`p-2 rounded-md transition-all ${
                  currentLayout === opt.id
                    ? 'bg-white shadow-sm text-indigo-600'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <button
          onClick={onRegenerate}
          disabled={isRegenerating}
          className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Regenerating...' : 'Regenerate'}
        </button>
      </div>
    </div>
  );
}
