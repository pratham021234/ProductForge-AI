import React from 'react';
import { VisFeature } from '../types';
import { ArrowRight } from 'lucide-react';

export function FeatureExplorer({ features, onFeatureClick }: { features: VisFeature[], onFeatureClick: (f: VisFeature) => void }) {
  // Sort by priority rank descending initially
  const sorted = [...features].sort((a, b) => a.priority_score - b.priority_score);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Feature Explorer</h2>
        <p className="text-sm text-gray-500">Comprehensive inventory of all scoped features.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="bg-gray-50/50 border-b border-gray-200 text-xs uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="px-6 py-4">Rank</th>
              <th className="px-6 py-4">Feature Name</th>
              <th className="px-6 py-4">MoSCoW</th>
              <th className="px-6 py-4 text-right">Impact</th>
              <th className="px-6 py-4 text-right">Effort</th>
              <th className="px-6 py-4 text-right">RICE Score</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sorted.map((feature, i) => (
              <tr 
                key={feature.id} 
                className="hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => onFeatureClick(feature)}
              >
                <td className="px-6 py-4 font-bold text-gray-400">#{i + 1}</td>
                <td className="px-6 py-4 font-bold text-gray-900">{feature.name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    feature.moscow_category === 'Must Have' ? 'bg-emerald-100 text-emerald-800' :
                    feature.moscow_category === 'Should Have' ? 'bg-blue-100 text-blue-800' :
                    feature.moscow_category === 'Could Have' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {feature.moscow_category}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-medium">{feature.rice_impact}</td>
                <td className="px-6 py-4 text-right font-medium">{feature.rice_effort}</td>
                <td className="px-6 py-4 text-right font-black text-indigo-600">{feature.rice_score.toFixed(1)}</td>
                <td className="px-6 py-4 text-right">
                  <ArrowRight className="w-4 h-4 text-gray-400 inline" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
