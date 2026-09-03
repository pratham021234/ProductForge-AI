import React from 'react';
import { Module5MVPPlan } from '../types';
import { Layers, Zap, Archive, CheckCircle2 } from 'lucide-react';

export function Module5MVPDashboard({ plan }: { plan: Module5MVPPlan }) {
  
  const mustHave = plan.feature_candidates.filter(f => f.priority?.moscow_category === 'Must Have');
  const shouldHave = plan.feature_candidates.filter(f => f.priority?.moscow_category === 'Should Have');
  const couldHave = plan.feature_candidates.filter(f => f.priority?.moscow_category === 'Could Have');
  const total = plan.feature_candidates.length;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Must Have Features</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600"><Zap className="w-5 h-5" /></div>
            <p className="text-2xl font-black text-gray-900">{mustHave.length}</p>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Should Have Features</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><Layers className="w-5 h-5" /></div>
            <p className="text-2xl font-black text-gray-900">{shouldHave.length}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Could Have Features</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-gray-100 p-2 rounded-lg text-gray-600"><Archive className="w-5 h-5" /></div>
            <p className="text-2xl font-black text-gray-900">{couldHave.length}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Features</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600"><CheckCircle2 className="w-5 h-5" /></div>
            <p className="text-2xl font-black text-gray-900">{total}</p>
          </div>
        </div>
      </div>

      {/* Feature Categories Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Must Have Column */}
        <div className="flex flex-col bg-gray-50 rounded-xl border border-gray-200 p-4 min-h-[500px]">
          <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wide mb-4 px-1 flex justify-between items-center">
            Must Have <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs">{mustHave.length}</span>
          </h3>
          <div className="space-y-3">
            {mustHave.map(feature => (
              <div key={feature.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-indigo-300 transition-colors">
                <h4 className="font-semibold text-gray-900 text-sm">{feature.name}</h4>
                <div className="mt-2 text-xs text-gray-500 flex justify-between items-center">
                  <span className="bg-gray-100 px-2 py-1 rounded">{feature.category || 'Uncategorized'}</span>
                  <span>Source: {feature.source || 'Manual'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Should Have Column */}
        <div className="flex flex-col bg-gray-50 rounded-xl border border-gray-200 p-4 min-h-[500px]">
          <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wide mb-4 px-1 flex justify-between items-center">
            Should Have <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">{shouldHave.length}</span>
          </h3>
          <div className="space-y-3">
            {shouldHave.map(feature => (
              <div key={feature.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-blue-300 transition-colors">
                <h4 className="font-semibold text-gray-900 text-sm">{feature.name}</h4>
                <div className="mt-2 text-xs text-gray-500 flex justify-between items-center">
                  <span className="bg-gray-100 px-2 py-1 rounded">{feature.category || 'Uncategorized'}</span>
                  <span>Source: {feature.source || 'Manual'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Could Have Column */}
        <div className="flex flex-col bg-gray-50 rounded-xl border border-gray-200 p-4 min-h-[500px]">
          <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wide mb-4 px-1 flex justify-between items-center">
            Could Have <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">{couldHave.length}</span>
          </h3>
          <div className="space-y-3">
            {couldHave.map(feature => (
              <div key={feature.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-gray-400 transition-colors">
                <h4 className="font-semibold text-gray-900 text-sm">{feature.name}</h4>
                <div className="mt-2 text-xs text-gray-500 flex justify-between items-center">
                  <span className="bg-gray-100 px-2 py-1 rounded">{feature.category || 'Uncategorized'}</span>
                  <span>Source: {feature.source || 'Manual'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
