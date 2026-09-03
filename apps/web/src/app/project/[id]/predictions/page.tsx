'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function PredictionsPage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(`/api/v1/predictions/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch ML Predictions');
        }
        const jsonData = await response.json();
        setData(jsonData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-white">
        <div className="flex flex-col items-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="mt-4 text-sm font-medium text-gray-400">Running ML Pipeline Models...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a] text-white">
        <div className="text-center max-w-md p-8 bg-neutral-900 border border-red-500/20 rounded-xl">
          <h2 className="text-xl font-semibold text-red-400 mb-2">Prediction Not Found</h2>
          <p className="text-gray-400 mb-6">{error || 'No prediction data found. Ensure ML agent has run.'}</p>
          <button 
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-sm font-medium transition-colors"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Calculate SVG stroke dash array for a semi-circle gauge (r=45, circumference ~ 282.7)
  // For a semi-circle, max length is 141.35
  const maxDash = 141.35;
  const dashVal = (data.success_probability / 100) * maxDash;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 font-sans p-6 pb-20">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="border-b border-neutral-800 pb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              ML Success Prediction
            </h1>
            <p className="text-neutral-400 mt-2 text-lg">AI-driven analysis of your startup's probability of success.</p>
          </div>
          <div className="text-right">
            <span className="text-xs uppercase tracking-widest text-neutral-500 font-bold">Model Version</span>
            <p className="text-sm text-indigo-400 font-mono mt-1">xgboost_v1</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Gauge Widget */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden">
            <h2 className="text-lg font-medium text-neutral-400 mb-6 z-10">Probability of Success</h2>
            
            <div className="relative w-64 h-32 flex items-end justify-center z-10 overflow-hidden">
              <svg className="absolute top-0 w-64 h-64" viewBox="0 0 100 100">
                {/* Background track */}
                <path d="M 10,50 A 40,40 0 0,1 90,50" fill="none" stroke="#262626" strokeWidth="10" strokeLinecap="round" />
                {/* Active track */}
                <path 
                  d="M 10,50 A 40,40 0 0,1 90,50" 
                  fill="none" 
                  stroke={data.success_probability > 70 ? '#10b981' : data.success_probability > 40 ? '#f59e0b' : '#ef4444'} 
                  strokeWidth="10" 
                  strokeLinecap="round" 
                  strokeDasharray={`${dashVal} ${maxDash}`}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center -mb-2">
                <span className="text-5xl font-bold tracking-tighter bg-gradient-to-b from-white to-neutral-400 bg-clip-text text-transparent">
                  {data.success_probability}%
                </span>
              </div>
            </div>

            <div className="mt-12 w-full grid grid-cols-2 gap-4 z-10">
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1">Confidence Score</p>
                <p className="text-2xl font-semibold text-white">{data.confidence_score}%</p>
              </div>
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1">Risk Level</p>
                <p className={`text-2xl font-semibold ${
                  data.risk_level === 'Low' ? 'text-emerald-400' : 
                  data.risk_level === 'Medium' ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {data.risk_level}
                </p>
              </div>
            </div>

            {/* Glowing background effect */}
            <div className={`absolute -bottom-24 w-64 h-64 blur-[100px] rounded-full z-0 opacity-20 ${
              data.success_probability > 70 ? 'bg-emerald-500' : 
              data.success_probability > 40 ? 'bg-amber-500' : 'bg-red-500'
            }`} />
          </div>

          {/* Explainability reasoning */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">AI Explainability</h2>
              </div>
              
              <div className="prose prose-invert prose-p:text-neutral-300 prose-p:leading-relaxed">
                <p className="text-[15px]">{data.explanation}</p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800">
              <h3 className="text-sm font-medium text-neutral-500 mb-4">Key Features Impacting Score</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">Market Potential</span>
                  <span className="text-emerald-400 font-medium">+ Positive Impact</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">Competition Density</span>
                  <span className="text-amber-400 font-medium">- Negative Impact</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">MVP Scope Complexity</span>
                  <span className="text-neutral-400 font-medium">Neutral</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
