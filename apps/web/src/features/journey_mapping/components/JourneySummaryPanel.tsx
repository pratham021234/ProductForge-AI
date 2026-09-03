import React from 'react';
import { JourneyMapSummary } from '../types';

export function JourneySummaryPanel({ summary }: { summary: JourneyMapSummary }) {
  if (!summary) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-red-50 border border-red-100 rounded-xl p-4">
        <h4 className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">Top Friction Points</h4>
        <ul className="space-y-1.5">
          {summary.top_friction_points.map((pt, i) => (
            <li key={i} className="text-sm text-red-900 flex items-start gap-2">
              <span className="text-red-500 mt-0.5">•</span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
        <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">Biggest Opportunities</h4>
        <ul className="space-y-1.5">
          {summary.biggest_opportunities.map((opp, i) => (
            <li key={i} className="text-sm text-emerald-900 flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5">•</span>
              <span>{opp}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex flex-col justify-center items-center text-center">
        <h4 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">Highest Drop-Off Risk</h4>
        <p className="text-xl font-bold text-amber-900">{summary.highest_drop_off_risk_stage || 'N/A'}</p>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex flex-col justify-center items-center text-center">
        <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Strongest Retention Driver</h4>
        <p className="text-sm font-semibold text-blue-900">{summary.strongest_retention_opportunity || 'N/A'}</p>
      </div>
    </div>
  );
}
