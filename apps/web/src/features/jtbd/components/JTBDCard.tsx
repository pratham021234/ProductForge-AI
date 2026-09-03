import React from 'react';
import { JTBDJob } from '../types';

interface JTBDCardProps {
  job: JTBDJob;
  type: 'functional' | 'emotional' | 'social';
}

export function JTBDCard({ job, type }: JTBDCardProps) {
  const getBadgeColor = () => {
    switch (type) {
      case 'functional': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'emotional': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'social': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-md border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex justify-between items-start mb-3">
        <h4 className="text-gray-900 font-semibold leading-snug">{job.job}</h4>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getBadgeColor()}`}>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </span>
      </div>
      <div className="flex space-x-4 mt-4 text-sm">
        {job.importance_score && (
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs uppercase tracking-wider">Importance</span>
            <span className="font-medium text-gray-900">{job.importance_score}/10</span>
          </div>
        )}
        {job.impact_score && (
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs uppercase tracking-wider">Impact</span>
            <span className="font-medium text-gray-900">{job.impact_score}/10</span>
          </div>
        )}
        {job.relevance_score && (
          <div className="flex flex-col">
            <span className="text-gray-500 text-xs uppercase tracking-wider">Relevance</span>
            <span className="font-medium text-gray-900">{job.relevance_score}/10</span>
          </div>
        )}
      </div>
    </div>
  );
}
