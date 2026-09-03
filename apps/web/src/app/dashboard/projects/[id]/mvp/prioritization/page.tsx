"use client";
import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Zap, RefreshCw, BarChart2 } from 'lucide-react';
import { usePrioritization, useGeneratePrioritization, useRecalculatePrioritization } from '@/features/prioritization/api';
import { PrioritizationDashboard } from '@/features/prioritization/components/PrioritizationDashboard';
import { FeatureRankingTable } from '@/features/prioritization/components/FeatureRankingTable';
import { MoscowBoard } from '@/features/prioritization/components/MoscowBoard';
import { PriorityCharts } from '@/features/prioritization/components/PriorityDistributionChart';

export default function PrioritizationPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: priorities, isLoading, error } = usePrioritization(projectId);
  const generatePri = useGeneratePrioritization(projectId);
  const recalcPri = useRecalculatePrioritization(projectId);

  const [activeTab, setActiveTab] = useState<'ranking' | 'moscow'>('ranking');

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading Prioritization Data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Data</h3>
        <p>There was a problem loading prioritization data. Please try refreshing.</p>
      </div>
    );
  }

  if (!priorities || priorities.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <Zap className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Prioritize MVP Features</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Use AI to evaluate your feature list using RICE (Reach, Impact, Confidence, Effort) and ICE frameworks, and automatically classify them into a MoSCoW board.
          </p>
          <button 
            onClick={() => generatePri.mutate()}
            disabled={generatePri.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generatePri.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <BarChart2 className="w-5 h-5" />}
            {generatePri.isPending ? "Analyzing & Scoring Features..." : "Generate Prioritization"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Prioritization Engine</h1>
            <p className="text-sm text-gray-500 mt-1">Data-driven feature scoring using RICE and MoSCoW methodologies.</p>
          </div>
          
          <button 
            onClick={() => recalcPri.mutate()}
            disabled={recalcPri.isPending}
            className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${recalcPri.isPending ? 'animate-spin' : ''}`} /> Recalculate Scores
          </button>
        </div>

        <PrioritizationDashboard data={priorities} />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm mb-6">
              <div className="flex border-b border-gray-200">
                <button 
                  onClick={() => setActiveTab('ranking')}
                  className={`px-6 py-3 text-sm font-bold uppercase tracking-wide border-b-2 transition-colors ${activeTab === 'ranking' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  Feature Ranking Table
                </button>
                <button 
                  onClick={() => setActiveTab('moscow')}
                  className={`px-6 py-3 text-sm font-bold uppercase tracking-wide border-b-2 transition-colors ${activeTab === 'moscow' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  MoSCoW Board
                </button>
              </div>
              
              <div className="p-6">
                {activeTab === 'ranking' && <FeatureRankingTable data={priorities} />}
                {activeTab === 'moscow' && <MoscowBoard data={priorities} projectId={projectId} />}
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <PriorityCharts data={priorities} />
          </div>
        </div>

      </div>
    </div>
  );
}
