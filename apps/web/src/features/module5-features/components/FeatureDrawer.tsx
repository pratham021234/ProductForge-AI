import React from 'react';
import { useModule5FeatureStore } from '../store';
import { X, Search, Users, Database } from 'lucide-react';

export function FeatureDrawer() {
  const { selectedFeature, isDrawerOpen, setDrawerOpen } = useModule5FeatureStore();

  if (!isDrawerOpen || !selectedFeature) return null;

  const sources = Array.isArray(selectedFeature.source_evidence?.source) 
    ? selectedFeature.source_evidence.source 
    : [];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />
      
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-gray-200 overflow-y-auto">
        <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-4 border-b border-gray-100 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-gray-900">Feature Details</h2>
          <button 
            onClick={() => setDrawerOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-8">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mb-3">
              {selectedFeature.category || 'Uncategorized'}
            </span>
            <h1 className="text-2xl font-black text-gray-900 mb-4">{selectedFeature.name}</h1>
            <p className="text-gray-600 leading-relaxed text-sm">
              {selectedFeature.description}
            </p>
          </div>

          <div className="space-y-6 pt-6 border-t border-gray-100">
            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-2">
                <Search className="w-4 h-4 text-gray-400" />
                Problem Solved
              </h3>
              <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100">
                {selectedFeature.problem_solved}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-gray-400" />
                Target Persona
              </h3>
              <p className="text-sm text-gray-700 font-medium">
                {selectedFeature.target_persona}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Database className="w-4 h-4 text-gray-400" />
                Source Evidence
              </h3>
              {sources.length > 0 ? (
                <ul className="space-y-2">
                  {sources.map((source: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-indigo-400 select-none mt-0.5">•</span>
                      <span>{source}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 italic">No specific evidence mapped.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
