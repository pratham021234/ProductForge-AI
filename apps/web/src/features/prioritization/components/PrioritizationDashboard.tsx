import React from 'react';
import { FeaturePrioritization } from '../types';

export function PrioritizationDashboard({ data }: { data: FeaturePrioritization[] }) {
  const counts = {
    'Must Have': 0,
    'Should Have': 0,
    'Could Have': 0,
    "Won't Have": 0
  };
  
  data.forEach(item => {
    if (counts[item.moscow_category] !== undefined) {
      counts[item.moscow_category]++;
    }
  });

  const moscowColors = {
    'Must Have': 'bg-red-50 text-red-600 border-red-200',
    'Should Have': 'bg-orange-50 text-orange-600 border-orange-200',
    'Could Have': 'bg-blue-50 text-blue-600 border-blue-200',
    "Won't Have": 'bg-gray-50 text-gray-600 border-gray-200',
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Features</span>
        <span className="text-3xl font-bold text-gray-900">{data.length}</span>
      </div>
      
      <div className="h-12 w-px bg-gray-200 hidden md:block"></div>
      
      <div className="flex flex-wrap gap-4">
        {(Object.keys(counts) as Array<keyof typeof counts>).map(cat => (
          <div key={cat} className={`flex flex-col items-center justify-center p-3 rounded-lg border min-w-[120px] ${moscowColors[cat]}`}>
            <span className="text-2xl font-bold">{counts[cat]}</span>
            <span className="text-xs font-semibold uppercase">{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
