import React from 'react';
import { UserJourneyStage } from '../types';

interface JourneyStageCardProps {
  stage: UserJourneyStage;
}

export function JourneyStageCard({ stage }: JourneyStageCardProps) {
  const getFrictionColor = (score?: number) => {
    if (!score) return 'bg-gray-100 text-gray-800';
    if (score < 4) return 'bg-green-100 text-green-800 border-green-200';
    if (score < 7) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
            {stage.position}
          </span>
          <h4 className="text-lg font-semibold text-gray-900">{stage.stage_name}</h4>
        </div>
        {stage.friction_score !== undefined && (
          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Friction</span>
            <span className={`text-xs font-bold px-2 py-1 rounded-md border ${getFrictionColor(stage.friction_score)}`}>
              {stage.friction_score} / 10
            </span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {stage.emotional_state && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Emotion:</span>
            <span className="text-sm bg-gray-100 px-2 py-0.5 rounded-full text-gray-800 border border-gray-200">
              {stage.emotional_state.state}
            </span>
          </div>
        )}

        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Goals</h5>
          <ul className="list-disc pl-4 space-y-1">
            {stage.goals.map((g, i) => (
              <li key={i} className="text-sm text-gray-700">{g}</li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Actions</h5>
          <ul className="list-disc pl-4 space-y-1">
            {stage.actions.map((a, i) => (
              <li key={i} className="text-sm text-blue-700">{a}</li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Pain Points</h5>
          <ul className="list-disc pl-4 space-y-1">
            {stage.pain_points.map((p, i) => (
              <li key={i} className="text-sm text-red-700">{p}</li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Opportunities</h5>
          <ul className="list-disc pl-4 space-y-1">
            {stage.opportunities.map((o, i) => (
              <li key={i} className="text-sm text-emerald-700">{o}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
