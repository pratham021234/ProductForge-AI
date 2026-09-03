import React from 'react';
import { Module5ExtractedFeature } from '../types';
import { useModule5FeatureStore } from '../store';
import { Sparkles } from 'lucide-react';

export function FeatureTable({ features }: { features: Module5ExtractedFeature[] }) {
  const { setSelectedFeature } = useModule5FeatureStore();

  if (!features || features.length === 0) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="px-6 py-4">Feature Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Target Persona</th>
              <th className="px-6 py-4">Sources</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {features.map((feature) => {
              
              const sources = feature.source_evidence?.source || [];
              const sourceCount = Array.isArray(sources) ? sources.length : 0;
              
              return (
                <tr 
                  key={feature.id} 
                  className="hover:bg-gray-50 transition-colors cursor-pointer group"
                  onClick={() => setSelectedFeature(feature)}
                >
                  <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {feature.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {feature.category || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {feature.target_persona || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {sourceCount} Evidence Points
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">
                      View Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
