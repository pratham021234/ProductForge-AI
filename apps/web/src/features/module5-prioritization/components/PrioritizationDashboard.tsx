import React from 'react';
import { Module5FeaturePriority } from '../types';
import { Target, TrendingUp, Filter, AlertTriangle } from 'lucide-react';

export function PrioritizationDashboard({ priorities }: { priorities: Module5FeaturePriority[] }) {
  const mustHave = priorities.filter(p => p.moscow_category === 'Must Have').length;
  const shouldHave = priorities.filter(p => p.moscow_category === 'Should Have').length;
  const couldHave = priorities.filter(p => p.moscow_category === 'Could Have').length;
  const wontHave = priorities.filter(p => p.moscow_category === 'Won\'t Have').length;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Features</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-gray-100 p-2 rounded-lg text-gray-600"><Target className="w-5 h-5" /></div>
            <p className="text-2xl font-black text-gray-900">{priorities.length}</p>
          </div>
        </div>
        
        <div className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Must Have</p>
          <p className="mt-3 text-3xl font-black text-emerald-900">{mustHave}</p>
        </div>

        <div className="bg-white border border-blue-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">Should Have</p>
          <p className="mt-3 text-3xl font-black text-blue-900">{shouldHave}</p>
        </div>

        <div className="bg-white border border-yellow-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-yellow-600 uppercase tracking-wide">Could Have</p>
          <p className="mt-3 text-3xl font-black text-yellow-900">{couldHave}</p>
        </div>

        <div className="bg-white border border-red-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-red-600 uppercase tracking-wide">Won't Have</p>
          <p className="mt-3 text-3xl font-black text-red-900">{wontHave}</p>
        </div>
      </div>

      {/* MVP Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Must Build */}
        <div className="bg-gradient-to-b from-emerald-50 to-white rounded-xl border border-emerald-100 p-6">
          <h3 className="font-bold text-emerald-900 flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" /> Must Build (MVP)
          </h3>
          <ul className="space-y-3">
            {priorities.filter(p => p.moscow_category === 'Must Have').slice(0, 5).map(p => (
              <li key={p.id} className="bg-white px-4 py-3 rounded-lg border border-emerald-100 shadow-sm text-sm font-medium text-gray-800">
                {p.feature?.name || 'Unknown Feature'}
              </li>
            ))}
          </ul>
        </div>

        {/* Build Later */}
        <div className="bg-gradient-to-b from-blue-50 to-white rounded-xl border border-blue-100 p-6">
          <h3 className="font-bold text-blue-900 flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5" /> Build Later (V2+)
          </h3>
          <ul className="space-y-3">
            {priorities.filter(p => p.moscow_category === 'Should Have').slice(0, 5).map(p => (
              <li key={p.id} className="bg-white px-4 py-3 rounded-lg border border-blue-100 shadow-sm text-sm font-medium text-gray-800">
                {p.feature?.name || 'Unknown Feature'}
              </li>
            ))}
          </ul>
        </div>

        {/* Avoid */}
        <div className="bg-gradient-to-b from-red-50 to-white rounded-xl border border-red-100 p-6">
          <h3 className="font-bold text-red-900 flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" /> Avoid For MVP
          </h3>
          <ul className="space-y-3">
            {priorities.filter(p => p.moscow_category === 'Won\'t Have').slice(0, 5).map(p => (
              <li key={p.id} className="bg-white px-4 py-3 rounded-lg border border-red-100 shadow-sm text-sm font-medium text-gray-800">
                {p.feature?.name || 'Unknown Feature'}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}
