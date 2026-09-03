"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Lightbulb, Trash2, ListTree } from 'lucide-react';
import { 
  useModule5Features, 
  useGenerateModule5Features, 
  useDeleteModule5Features 
} from '@/features/module5-features/api';
import { FeatureTable } from '@/features/module5-features/components/FeatureTable';
import { FeatureDrawer } from '@/features/module5-features/components/FeatureDrawer';

export default function Module5FeatureExtractionPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: features, isLoading, error } = useModule5Features(projectId);
  const generateFeatures = useGenerateModule5Features(projectId);
  const deleteFeatures = useDeleteModule5Features(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading Feature Extraction Engine...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading Features</h3>
        <p>There was a problem loading the feature extraction module.</p>
      </div>
    );
  }

  if (!features || features.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="bg-indigo-50 p-4 rounded-full mb-6 text-indigo-600 inline-block">
            <Lightbulb className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Feature Extraction</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Our AI Agent will analyze your project's market research, competitor gaps, customer personas, and JTBDs to extract 20-50 high-impact candidate features.
          </p>
          <button 
            onClick={() => generateFeatures.mutate()}
            disabled={generateFeatures.isPending}
            className="w-full max-w-sm mx-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
          >
            {generateFeatures.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
            {generateFeatures.isPending ? "Analyzing Research..." : "Run Extraction Agent"}
          </button>
        </div>
      </div>
    );
  }

  // Calculate summary stats
  const totalFeatures = features.length;
  const categories = new Set(features.map(f => f.category)).size;
  const aiFeatures = features.filter(f => f.name.toLowerCase().includes('ai') || f.category?.toLowerCase() === 'ai features').length;

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <FeatureDrawer />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Feature Candidates</h1>
            <p className="text-sm text-gray-500 mt-1">
              {totalFeatures} features extracted based on your product research.
            </p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => deleteFeatures.mutate()}
              disabled={deleteFeatures.isPending}
              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-50 transition-colors shadow-sm disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" /> Clear All
            </button>
            <button 
              onClick={() => generateFeatures.mutate()}
              disabled={generateFeatures.isPending}
              className="inline-flex items-center gap-2 bg-indigo-600 border border-transparent text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {generateFeatures.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ListTree className="w-4 h-4" />}
              Re-Run Agent
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Features</p>
            <p className="text-2xl font-black text-gray-900 mt-2">{totalFeatures}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Categories</p>
            <p className="text-2xl font-black text-gray-900 mt-2">{categories}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">AI Features</p>
            <p className="text-2xl font-black text-gray-900 mt-2">{aiFeatures}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Market Opportunities</p>
            <p className="text-2xl font-black text-gray-900 mt-2 text-emerald-600">High</p>
          </div>
        </div>

        <FeatureTable features={features} />

      </div>
    </div>
  );
}
