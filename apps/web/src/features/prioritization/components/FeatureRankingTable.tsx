import React, { useState } from 'react';
import { FeaturePrioritization } from '../types';
import { ArrowUpDown } from 'lucide-react';

export function FeatureRankingTable({ data }: { data: FeaturePrioritization[] }) {
  const [sortConfig, setSortConfig] = useState<{key: keyof FeaturePrioritization, direction: 'asc'|'desc'} | null>({ key: 'priority_rank', direction: 'asc' });

  const sortedData = React.useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key]! < b[sortConfig.key]!) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key]! > b[sortConfig.key]!) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const requestSort = (key: keyof FeaturePrioritization) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getMoscowColor = (category: string) => {
    switch (category) {
      case 'Must Have': return 'bg-red-100 text-red-700';
      case 'Should Have': return 'bg-orange-100 text-orange-700';
      case 'Could Have': return 'bg-blue-100 text-blue-700';
      case "Won't Have": return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const ScoreHeader = ({ label, sortKey }: { label: string, sortKey: keyof FeaturePrioritization }) => (
    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => requestSort(sortKey)}>
      <div className="flex items-center gap-1">
        {label} <ArrowUpDown className="w-3 h-3" />
      </div>
    </th>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <ScoreHeader label="Rank" sortKey="priority_rank" />
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Feature</th>
            <ScoreHeader label="Reach" sortKey="reach_score" />
            <ScoreHeader label="Impact" sortKey="impact_score" />
            <ScoreHeader label="Confidence" sortKey="confidence_score" />
            <ScoreHeader label="Effort" sortKey="effort_score" />
            <ScoreHeader label="Ease" sortKey="ease_score" />
            <ScoreHeader label="RICE" sortKey="rice_score" />
            <ScoreHeader label="ICE" sortKey="ice_score" />
            <ScoreHeader label="MoSCoW" sortKey="moscow_category" />
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedData.map((item, idx) => (
            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">
                #{idx + 1}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 truncate max-w-[200px]" title={item.feature_name}>
                {item.feature_name || 'Unknown Feature'}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.reach_score}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.impact_score}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.confidence_score}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.effort_score}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.ease_score}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-indigo-600">{item.rice_score.toFixed(1)}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-emerald-600">{item.ice_score.toFixed(1)}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm">
                <span className={`px-2 py-1 rounded-md text-xs font-bold ${getMoscowColor(item.moscow_category)}`}>
                  {item.moscow_category}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
