import React from 'react';
import { VisMetrics } from '../types';
import { Zap, Target, Clock, Activity } from 'lucide-react';

export function KPIHeader({ metrics }: { metrics: VisMetrics }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
        <div className="bg-indigo-100 p-3 rounded-xl">
          <Activity className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Readiness Score</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-gray-900">{metrics.mvp_readiness_score}</span>
            <span className="text-sm font-medium text-gray-400">/100</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
        <div className="bg-emerald-100 p-3 rounded-xl">
          <Zap className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Must Have MVP</p>
          <p className="text-2xl font-black text-gray-900">{metrics.must_have_count}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
        <div className="bg-blue-100 p-3 rounded-xl">
          <Target className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Scoped</p>
          <p className="text-2xl font-black text-gray-900">{metrics.total_features}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
        <div className="bg-purple-100 p-3 rounded-xl">
          <Clock className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Est. Timeline</p>
          <p className="text-2xl font-black text-gray-900">{metrics.estimated_timeline}</p>
        </div>
      </div>
    </div>
  );
}
