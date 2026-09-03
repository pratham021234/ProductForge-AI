import React from 'react';
import { JTBDJob, JTBDPainPoint, JTBDOutcome, JTBDOpportunity, JTBDRecommendation } from '../types';
import { JTBDCard } from './JTBDCard';

export function JobList({ jobs, type }: { jobs: JTBDJob[], type: 'functional' | 'emotional' | 'social' }) {
  if (!jobs || jobs.length === 0) return <p className="text-gray-500 italic">No {type} jobs identified yet.</p>;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {jobs.map((job, idx) => (
        <JTBDCard key={idx} job={job} type={type} />
      ))}
    </div>
  );
}

export function PainPointList({ points }: { points: JTBDPainPoint[] }) {
  if (!points || points.length === 0) return <p className="text-gray-500 italic">No pain points identified yet.</p>;
  return (
    <div className="flex flex-wrap gap-3">
      {points.map((pt, idx) => (
        <div key={idx} className="bg-red-50 text-red-700 px-4 py-2 rounded-lg border border-red-100 flex items-center space-x-2 shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          <span className="font-medium text-sm">{pt.point}</span>
          {pt.severity && <span className="bg-red-200 text-red-800 text-xs px-2 py-0.5 rounded-full ml-2">Sev: {pt.severity}</span>}
        </div>
      ))}
    </div>
  );
}

export function OutcomeList({ outcomes }: { outcomes: JTBDOutcome[] }) {
  if (!outcomes || outcomes.length === 0) return <p className="text-gray-500 italic">No desired outcomes identified yet.</p>;
  return (
    <ul className="space-y-3">
      {outcomes.map((out, idx) => (
        <li key={idx} className="flex items-start p-3 bg-green-50 rounded-lg border border-green-100">
          <svg className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <div>
            <p className="text-gray-900 font-medium">{out.outcome}</p>
            {out.priority && <p className="text-xs text-green-700 mt-1 uppercase tracking-wider">Priority: {out.priority}/10</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function OpportunityPanel({ opportunities }: { opportunities: JTBDOpportunity[] }) {
  if (!opportunities || opportunities.length === 0) return <p className="text-gray-500 italic">No opportunities identified yet.</p>;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {opportunities.map((opp, idx) => (
        <div key={idx} className="bg-gradient-to-br from-indigo-50 to-blue-50 p-5 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-100 rounded-full opacity-50"></div>
          <h4 className="font-semibold text-indigo-900 relative z-10">{opp.insight}</h4>
          {opp.potential && <p className="text-sm text-indigo-700 mt-2 relative z-10 font-medium">Potential: {opp.potential}</p>}
        </div>
      ))}
    </div>
  );
}

export function RecommendationPanel({ recommendations }: { recommendations: JTBDRecommendation[] }) {
  if (!recommendations || recommendations.length === 0) return <p className="text-gray-500 italic">No recommendations identified yet.</p>;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {recommendations.map((rec, idx) => (
        <div key={idx} className="bg-white p-5 rounded-xl border border-amber-200 shadow-sm border-l-4 border-l-amber-400">
          <h4 className="font-semibold text-gray-900">{rec.action}</h4>
          {rec.impact && <p className="text-sm text-gray-500 mt-2">Impact: {rec.impact}</p>}
        </div>
      ))}
    </div>
  );
}
