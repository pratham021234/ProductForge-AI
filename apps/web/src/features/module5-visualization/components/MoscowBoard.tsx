import React from 'react';
import { VisFeature } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const columns = [
  { id: 'Must Have', title: 'Must Have', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'Should Have', title: 'Should Have', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'Could Have', title: 'Could Have', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { id: 'Won\'t Have', title: 'Won\'t Have', color: 'bg-red-100 text-red-800 border-red-200' }
];

export function MoscowBoard({ features, onFeatureClick }: { features: VisFeature[], onFeatureClick: (f: VisFeature) => void }) {
  
  const getFeaturesForCol = (colId: string) => {
    return features
      .filter(f => f.moscow_category === colId)
      .sort((a, b) => b.rice_score - a.rice_score);
  };

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 h-full">
      {columns.map(col => (
        <div key={col.id} className="flex-1 min-w-[300px] flex flex-col bg-gray-50/50 rounded-2xl border border-gray-200 shadow-inner">
          <div className="p-4 border-b border-gray-200 bg-white/50 rounded-t-2xl">
            <div className={`inline-flex px-3 py-1 rounded-md text-sm font-bold border ${col.color}`}>
              {col.title} ({getFeaturesForCol(col.id).length})
            </div>
          </div>
          
          <div className="p-4 flex-1 space-y-4 overflow-y-auto">
            <AnimatePresence>
              {getFeaturesForCol(col.id).map(feature => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ y: -2, boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                  key={feature.id}
                  onClick={() => onFeatureClick(feature)}
                  className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 cursor-pointer"
                >
                  <h4 className="font-bold text-gray-900 text-sm mb-2">{feature.name}</h4>
                  
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-xs font-bold text-gray-400 uppercase">RICE Score</span>
                    <span className="text-sm font-black text-indigo-600">{feature.rice_score.toFixed(1)}</span>
                  </div>
                  
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                    <div 
                      className="bg-indigo-500 h-1.5 rounded-full" 
                      style={{ width: `${Math.min(100, (feature.rice_score / 100) * 100)}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ))}
    </div>
  );
}
