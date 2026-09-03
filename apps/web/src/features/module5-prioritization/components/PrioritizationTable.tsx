import React from 'react';
import { Module5FeaturePriority } from '../types';
import { ArrowUp, ArrowDown, Minus, Info } from 'lucide-react';

export function PrioritizationTable({ priorities }: { priorities: Module5FeaturePriority[] }) {
  if (!priorities || priorities.length === 0) return null;

  const getMoSCoWBadge = (cat: string) => {
    switch (cat) {
      case 'Must Have': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Should Have': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Could Have': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Won\'t Have': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="px-6 py-4">Rank</th>
              <th className="px-6 py-4 min-w-[200px]">Feature</th>
              <th className="px-6 py-4">MoSCoW</th>
              <th className="px-6 py-4 text-center">RICE</th>
              <th className="px-6 py-4 text-center">ICE</th>
              <th className="px-6 py-4 max-w-xs">AI Reasoning</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {priorities.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-base">#{p.priority_rank}</span>
                    {p.priority_rank <= 3 && <ArrowUp className="w-4 h-4 text-emerald-500" />}
                  </div>
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">
                  {p.feature?.name || 'Unknown Feature'}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getMoSCoWBadge(p.moscow_category)}`}>
                    {p.moscow_category}
                  </span>
                </td>
                <td className="px-6 py-4 text-center font-mono font-medium text-indigo-600 bg-indigo-50/30">
                  {p.rice_score.toFixed(1)}
                </td>
                <td className="px-6 py-4 text-center font-mono font-medium text-blue-600 bg-blue-50/30">
                  {p.ice_score.toFixed(1)}
                </td>
                <td className="px-6 py-4 max-w-xs">
                  <div className="flex items-start gap-2 group">
                    <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0 group-hover:text-indigo-500 transition-colors" />
                    <p className="text-xs text-gray-600 line-clamp-2 group-hover:line-clamp-none transition-all">
                      {p.ai_reasoning}
                    </p>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
