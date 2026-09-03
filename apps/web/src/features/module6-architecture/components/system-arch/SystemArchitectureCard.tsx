import React, { useState } from 'react';
import { Layers, Loader2, Play, AlertCircle, Download, FileJson } from 'lucide-react';
import { useArchitectureSystemSpec, useGenerateArchitectureSystemSpec } from '../../api';
import { SystemDiagramViewer } from './SystemDiagramViewer';
import { SystemInspector } from './SystemInspector';

interface Props {
  projectId: string;
  architectureId: string;
}

export function SystemArchitectureCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureSystemSpec(projectId, architectureId);
  const { trigger: generateSpec, isMutating } = useGenerateArchitectureSystemSpec(projectId, architectureId);
  
  const [error, setError] = useState('');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'diagram' | 'json'>('diagram');
  
  const systemSpec = data?.data;

  const handleGenerate = async () => {
    setError('');
    try {
      await generateSpec();
      mutate();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Generation failed.');
    }
  };

  const handleDownloadJson = () => {
    if (!systemSpec) return;
    const blob = new Blob([JSON.stringify(systemSpec.architecture_json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'system-architecture.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMermaid = () => {
    if (!systemSpec) return;
    const blob = new Blob([systemSpec.mermaid_code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'system-architecture.mmd';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-xl"></div>;
  }

  if (isMutating) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Architecting System...</h3>
        <p className="text-sm text-gray-500 max-w-md">
          Analyzing Tech Stack, Database Schema, and API Specifications to design a comprehensive, scalable system architecture and Mermaid flowchart.
        </p>
      </div>
    );
  }

  if (!systemSpec) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">System Architecture</h2>
        </div>
        <p className="text-gray-500 mb-6">
          Automatically generate a complete Cloud/System Architecture diagram, component map, and data flow based on all prior architectural phases.
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {error}</div>}

        <button 
          onClick={handleGenerate}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Generate System Architecture
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[850px]">
      <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{systemSpec.architecture_json.name || "System Architecture"}</h2>
            <div className="text-xs text-gray-500 flex items-center gap-3">
              <span>{systemSpec.architecture_json.components?.length || 0} Components</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="flex bg-gray-200/50 p-1 rounded-lg">
                <button 
                    onClick={() => setActiveTab('diagram')}
                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'diagram' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Diagram
                </button>
                <button 
                    onClick={() => setActiveTab('json')}
                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'json' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    JSON
                </button>
            </div>
            
            <div className="h-6 w-px bg-gray-200"></div>

            <button 
                onClick={handleDownloadMermaid}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-200 transition-colors"
                title="Download Mermaid Diagram"
            >
                <Download className="w-4 h-4" /> MMD
            </button>
            <button 
                onClick={handleDownloadJson}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-200 transition-colors"
                title="Download JSON Spec"
            >
                <FileJson className="w-4 h-4" /> JSON
            </button>

            {error && <span className="text-xs text-red-600 font-bold">{error}</span>}
            <button 
                onClick={handleGenerate}
                disabled={isMutating}
                className="px-4 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors ml-2"
            >
                Regenerate
            </button>
        </div>
      </div>
      
      {/* Content Area */}
      <div className="flex-1 flex overflow-hidden bg-white">
        {activeTab === 'diagram' && (
            <>
                <div className="w-2/3 border-r border-gray-100 bg-gray-50/50 relative">
                    <SystemDiagramViewer 
                        mermaidCode={systemSpec.mermaid_code} 
                        onNodeClick={(id) => setSelectedComponentId(id)}
                    />
                </div>
                <div className="w-1/3 overflow-y-auto">
                    <SystemInspector 
                        spec={systemSpec.architecture_json} 
                        selectedComponentId={selectedComponentId}
                    />
                </div>
            </>
        )}
        
        {activeTab === 'json' && (
            <div className="flex-1 bg-[#1e1e1e] overflow-auto p-4">
                <pre className="text-sm font-mono text-[#9cdcfe]">
                    {JSON.stringify(systemSpec.architecture_json, null, 2)}
                </pre>
            </div>
        )}
      </div>
    </div>
  );
}
