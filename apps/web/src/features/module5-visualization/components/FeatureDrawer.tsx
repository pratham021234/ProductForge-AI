import React from 'react';
import { VisFeature } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, List, AlertTriangle } from 'lucide-react';

interface Props {
  feature: VisFeature | null;
  onClose: () => void;
}

export function FeatureDrawer({ feature, onClose }: Props) {
  return (
    <AnimatePresence>
      {feature && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-gray-900/40 z-40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%', boxShadow: '-20px 0 25px -5px rgb(0 0 0 / 0)' }}
            animate={{ x: 0, boxShadow: '-20px 0 25px -5px rgb(0 0 0 / 0.1)' }}
            exit={{ x: '100%', boxShadow: '-20px 0 25px -5px rgb(0 0 0 / 0)' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="fixed top-0 right-0 w-full max-w-lg h-full bg-white z-50 border-l border-gray-200 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 truncate pr-4">{feature.name}</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors shrink-0">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Description</h3>
                <p className="text-gray-800 text-sm leading-relaxed">{feature.description || 'No description available.'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <span className="text-xs font-bold text-gray-400 block mb-1">RICE SCORE</span>
                  <span className="text-3xl font-black text-indigo-600 block">{feature.rice_score.toFixed(1)}</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <span className="text-xs font-bold text-gray-400 block mb-1">MoSCoW</span>
                  <span className="text-lg font-bold text-gray-900 block mt-1">{feature.moscow_category}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">RICE Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 font-medium">Reach</span>
                    <span className="font-bold">{feature.rice_reach.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-indigo-400 h-1.5 rounded-full" style={{width: `${(feature.rice_reach/10)*100}%`}} /></div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 font-medium">Impact</span>
                    <span className="font-bold">{feature.rice_impact.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-indigo-400 h-1.5 rounded-full" style={{width: `${(feature.rice_impact/10)*100}%`}} /></div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 font-medium">Confidence</span>
                    <span className="font-bold">{feature.rice_confidence.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-indigo-400 h-1.5 rounded-full" style={{width: `${feature.rice_confidence}%`}} /></div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 font-medium">Effort</span>
                    <span className="font-bold">{feature.rice_effort.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5"><div className="bg-indigo-400 h-1.5 rounded-full" style={{width: `${(feature.rice_effort/10)*100}%`}} /></div>
                </div>
              </div>

              {feature.ai_reasoning && (
                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">AI Reasoning</h3>
                  <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                    <p className="text-sm text-indigo-900 leading-relaxed italic">"{feature.ai_reasoning}"</p>
                  </div>
                </div>
              )}
              
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
