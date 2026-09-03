import React, { useState } from 'react';
import { Cloud, Loader2, Play, AlertCircle } from 'lucide-react';
import { useArchitectureInfrastructure, useGenerateArchitectureInfrastructure } from '../../api';
import { InfrastructureDashboard } from './InfrastructureDashboard';
import { ProfileDetailView } from './ProfileDetailView';
import { ArchitectureInfrastructure } from '../../types';

interface Props {
  projectId: string;
  architectureId: string;
}

export function InfrastructureCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureInfrastructure(projectId, architectureId);
  const { trigger: generateInfra, isMutating } = useGenerateArchitectureInfrastructure(projectId, architectureId);
  
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<ArchitectureInfrastructure | null>(null);
  
  const infraData = data?.data || [];

  const handleGenerate = async () => {
    setError('');
    try {
      await generateInfra();
      mutate();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Generation failed.');
    }
  };

  if (isLoading) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-xl"></div>;
  }

  if (isMutating) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Architecting Cloud Infrastructure...</h3>
        <p className="text-sm text-gray-500 max-w-md">
          Analyzing project requirements and scaling metrics to design optimized infrastructure for Small, Growth, and Enterprise scale deployments.
        </p>
      </div>
    );
  }

  // No Data - Initial State
  if (infraData.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <Cloud className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Infrastructure Recommendations</h2>
        </div>
        <p className="text-gray-500 mb-6 max-w-2xl">
          Automatically generate cloud deployment strategies for three distinct phases of your product lifecycle: Small Startup (cost-optimized), Growth (scale-optimized), and Enterprise (security & HA optimized).
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {error}</div>}

        <button 
          onClick={handleGenerate}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Generate Infrastructure Plan
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[850px]">
        {/* Header */}
        <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
                    <Cloud className="w-5 h-5" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-gray-900">Infrastructure</h2>
                    <div className="text-xs text-gray-500 flex items-center gap-3">
                        <span>3 Deployment Profiles</span>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                {selectedProfile && (
                    <button 
                        onClick={() => setSelectedProfile(null)}
                        className="px-4 py-1.5 text-sm font-bold rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors shadow-sm mr-2"
                    >
                        Back to Comparison
                    </button>
                )}
                {error && <span className="text-xs text-red-600 font-bold">{error}</span>}
                <button 
                    onClick={handleGenerate}
                    disabled={isMutating}
                    className="px-4 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                    Regenerate All
                </button>
            </div>
        </div>
      
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {!selectedProfile ? (
            <InfrastructureDashboard 
                profiles={infraData} 
                onSelectProfile={(profile) => setSelectedProfile(profile)} 
            />
        ) : (
            <ProfileDetailView 
                profile={selectedProfile}
                projectId={projectId}
                architectureId={architectureId}
                onRefresh={mutate}
            />
        )}
      </div>
    </div>
  );
}
