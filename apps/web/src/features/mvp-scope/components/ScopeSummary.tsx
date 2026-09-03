import React from 'react';
import { MVPScope } from '../types';
import { Clock, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function ScopeSummary({ scope }: { scope: MVPScope }) {
  const { insights } = scope;
  
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
      
      <div className="flex gap-8">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Build Now</span>
          <span className="text-3xl font-black text-indigo-600">{scope.build_now.length}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Build Later</span>
          <span className="text-3xl font-black text-gray-600">{scope.build_later.length}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Don't Build</span>
          <span className="text-3xl font-black text-gray-400">{scope.dont_build.length}</span>
        </div>
      </div>

      <div className="w-full md:w-auto flex-1 md:max-w-md bg-gray-50 rounded-lg p-4 border border-gray-100">
        <h4 className="text-xs font-bold text-gray-700 uppercase mb-3 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> AI Strategy Insights
        </h4>
        
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">
              {insights?.estimated_duration_weeks ? `~${insights.estimated_duration_weeks} Weeks` : 'Unknown duration'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">
              {insights?.recommended_team_size ? `${insights.recommended_team_size} Engineers` : 'Unknown team size'}
            </span>
          </div>
        </div>
        
        {insights?.complexity_warning && (
          <div className="bg-amber-50 text-amber-800 text-xs p-2.5 rounded border border-amber-200 flex items-start gap-2 leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{insights.complexity_warning}</span>
          </div>
        )}
      </div>

    </div>
  );
}
