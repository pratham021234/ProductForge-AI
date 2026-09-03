import React from 'react';
import { StrategicRecommendations as RecsType } from '../types';
import { Lightbulb, Box, Navigation, Rocket, ShieldAlert } from 'lucide-react';

export function StrategicRecommendations({ recommendations }: { recommendations?: RecsType }) {
  if (!recommendations) return null;

  const getIconAndColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'product': return { icon: Box, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' };
      case 'marketing': return { icon: Navigation, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' };
      case 'mvp': return { icon: Rocket, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
      case 'risk': return { icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
      default: return { icon: Lightbulb, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
    }
  };

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-indigo-600" /> Strategic Recommendations
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(recommendations).map(([category, recs]) => {
          if (!recs || recs.length === 0) return null;
          const { icon: Icon, color, bg, border } = getIconAndColor(category);
          
          return (
            <div key={category} className={`bg-white border ${border} rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow`}>
              <div className={`${bg} border-b ${border} p-4 flex items-center gap-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
                <h4 className="font-bold text-gray-900">{category}</h4>
              </div>
              <ul className="p-4 space-y-3">
                {recs.map((rec, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className={`${color} mt-0.5`}>•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
