'use client';

import React from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { ShieldAlert, TrendingUp, TrendingDown, Info } from 'lucide-react';

interface PredictionSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function PredictionSection({ sectionData, onRegenerate, isGenerating }: PredictionSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="prediction" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Success Prediction</h2>
        <EmptyState 
          title="Prediction Unavailable"
          description="Run the Startup Success Prediction Engine (Module 8) to generate an ML forecast."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { prediction = {} } = data;
  const prob = (prediction.success_probability || 0) * 100;

  return (
    <SectionContainer
      id="prediction"
      title="Startup Success Prediction"
      sectionKey="startup_prediction"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-white/60 backdrop-blur rounded border border-indigo-100 text-xs text-indigo-700">
            <Info className="w-3 h-3" />
            Machine Learning Estimate
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="text-center md:text-left">
            <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-2">Estimated Success Probability</h3>
            <div className="text-7xl font-black text-indigo-950 mb-2 tracking-tighter">
              {prob.toFixed(1)}%
            </div>
            <p className="text-sm text-indigo-800/70 font-medium">
              Model Confidence: {prediction.confidence || 'Medium'}
            </p>
          </div>
          
          <div className="flex-1 max-w-lg bg-white/60 p-6 rounded-xl border border-indigo-50">
            <p className="text-gray-700 italic leading-relaxed text-sm">
              "{prediction.explanation || 'The model has analyzed the product metrics against historical startup data to generate this probability.'}"
            </p>
            <div className="mt-4 flex items-start gap-2 bg-yellow-50 p-3 rounded-lg border border-yellow-100">
              <ShieldAlert className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
              <p className="text-xs text-yellow-800">
                <strong>Disclaimer:</strong> This is an algorithmic estimate based on provided features, not a financial guarantee.
              </p>
            </div>
          </div>
        </div>
      </div>

      {prediction.factors && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white border rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4 border-b pb-4">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h3 className="font-bold text-gray-900">Positive Factors</h3>
            </div>
            <ul className="space-y-3">
              {prediction.factors.positive?.map((factor: any, idx: number) => (
                <li key={idx} className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">{factor.feature}</span>
                  <span className="text-green-600 font-medium px-2 py-1 bg-green-50 rounded">+{factor.impact?.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4 border-b pb-4">
              <TrendingDown className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-gray-900">Risk Factors</h3>
            </div>
            <ul className="space-y-3">
              {prediction.factors.negative?.map((factor: any, idx: number) => (
                <li key={idx} className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">{factor.feature}</span>
                  <span className="text-red-600 font-medium px-2 py-1 bg-red-50 rounded">-{factor.impact?.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      )}
    </SectionContainer>
  );
}
