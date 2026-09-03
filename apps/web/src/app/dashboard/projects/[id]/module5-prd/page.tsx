"use client";
import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, FileText, Plus } from 'lucide-react';
import { 
  useModule5PRDs, 
  useGenerateModule5PRD 
} from '@/features/module5-prd/api';
import { PRDList } from '@/features/module5-prd/components/PRDList';
import { PRDViewer } from '@/features/module5-prd/components/PRDViewer';
import { useModule5PRDStore } from '@/features/module5-prd/store';

export default function Module5PRDPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: prds, isLoading, error } = useModule5PRDs(projectId);
  const generateMutation = useGenerateModule5PRD(projectId);
  
  const { selectedPrdId, setSelectedPrdId, isGeneratingMode, setIsGeneratingMode } = useModule5PRDStore();
  const [featureNameInput, setFeatureNameInput] = useState('');

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading PRD Generator...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-xl border border-red-200 m-8">
        <h3 className="text-lg font-semibold mb-2">Error Loading PRDs</h3>
        <p>There was a problem loading the PRD generation module.</p>
      </div>
    );
  }

  const selectedPrd = selectedPrdId ? prds?.find(p => p.id === selectedPrdId) : null;

  if (selectedPrd) {
    return (
      <div className="min-h-screen bg-gray-50/50 py-8 px-4 sm:px-6 lg:px-8">
        <PRDViewer prd={selectedPrd} onBack={() => setSelectedPrdId(null)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">PRD Generator</h1>
            <p className="text-sm text-gray-500 mt-1">
              Convert prioritized MVP features into structured engineering requirements.
            </p>
          </div>
          
          <button 
            onClick={() => setIsGeneratingMode(!isGeneratingMode)}
            className="inline-flex items-center gap-2 bg-indigo-600 border border-transparent text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> New PRD
          </button>
        </div>

        {isGeneratingMode && (
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Generate New PRD</h3>
            <p className="text-sm text-gray-500 mb-4">Enter the name of a feature from your MVP Scope to generate a detailed requirement document.</p>
            
            <div className="flex gap-3">
              <input 
                type="text" 
                value={featureNameInput}
                onChange={(e) => setFeatureNameInput(e.target.value)}
                placeholder="e.g. Lead Management Dashboard"
                className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
              />
              <button 
                onClick={() => {
                  if(featureNameInput.trim()) {
                    generateMutation.mutate({ feature_name: featureNameInput }, {
                      onSuccess: () => {
                        setFeatureNameInput('');
                        setIsGeneratingMode(false);
                      }
                    });
                  }
                }}
                disabled={!featureNameInput.trim() || generateMutation.isPending}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
              >
                {generateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Generate
              </button>
            </div>
          </div>
        )}

        <PRDList 
          prds={prds || []} 
          projectId={projectId} 
          onSelect={setSelectedPrdId} 
        />

      </div>
    </div>
  );
}
