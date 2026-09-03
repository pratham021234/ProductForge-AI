import React from 'react';
import { FeaturePrioritization } from '../types';

export function PriorityCharts({ data }: { data: FeaturePrioritization[] }) {
  
  // Custom simple Bar chart for top 10 RICE scores
  const top10 = [...data].sort((a,b) => b.rice_score - a.rice_score).slice(0, 10);
  const maxRice = Math.max(...top10.map(d => d.rice_score), 1); // prevent / 0

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4">Top 10 Features (RICE Score)</h3>
        <div className="space-y-4">
          {top10.map(item => (
            <div key={item.id} className="relative">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="truncate max-w-[80%]">{item.feature_name}</span>
                <span className="text-indigo-600">{item.rice_score.toFixed(1)}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" 
                  style={{ width: `${(item.rice_score / maxRice) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
          {top10.length === 0 && (
             <p className="text-sm text-gray-500">No data available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
