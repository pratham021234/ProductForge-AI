import React, { useState } from 'react';
import { Network, Loader2, Play, AlertCircle, FileJson, Download, Copy, Code2 } from 'lucide-react';
import { useArchitectureApiSpec, useGenerateArchitectureApiSpec } from '../../api';
import { ApiEndpointExplorer } from './ApiEndpointExplorer';
import { ApiCodeViewer } from './ApiCodeViewer';

interface Props {
  projectId: string;
  architectureId: string;
}

export function ApiSpecificationCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureApiSpec(projectId, architectureId);
  const { trigger: generateSpec, isMutating } = useGenerateArchitectureApiSpec(projectId, architectureId);
  
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'explorer' | 'json' | 'yaml'>('explorer');
  
  const apiSpec = data?.data;

  const handleGenerate = async () => {
    setError('');
    try {
      await generateSpec();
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
        <h3 className="text-lg font-bold text-gray-900 mb-2">Generating API Specification...</h3>
        <p className="text-sm text-gray-500 max-w-md">
          Designing RESTful endpoints, defining request/response schemas, and compiling OpenAPI 3.1 definitions based on your Database Schema and MVP Requirements.
        </p>
      </div>
    );
  }

  if (!apiSpec) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-100 text-purple-600 p-2 rounded-lg">
            <Network className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">API Specification</h2>
        </div>
        <p className="text-gray-500 mb-6">
          Automatically generate a complete OpenAPI 3.1 specification for your product. You must generate a Database Schema first.
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {error}</div>}

        <button 
          onClick={handleGenerate}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Generate API
        </button>
      </div>
    );
  }

  const endpointCount = Object.values(apiSpec.specification_json.paths || {}).reduce(
    (acc: number, pathMethods: any) => acc + Object.keys(pathMethods).length, 0
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[800px]">
      <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 text-purple-600 p-2 rounded-lg">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">API Specification</h2>
            <div className="text-xs text-gray-500 flex items-center gap-3">
              <span>{endpointCount} Endpoints</span>
              <span>OpenAPI {apiSpec.openapi_version}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="flex bg-gray-200/50 p-1 rounded-lg">
                <button 
                    onClick={() => setActiveTab('explorer')}
                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'explorer' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Explorer
                </button>
                <button 
                    onClick={() => setActiveTab('json')}
                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'json' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    JSON
                </button>
                <button 
                    onClick={() => setActiveTab('yaml')}
                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'yaml' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    YAML
                </button>
            </div>
            
            <div className="h-6 w-px bg-gray-200"></div>

            {error && <span className="text-xs text-red-600 font-bold">{error}</span>}
            <button 
                onClick={handleGenerate}
                disabled={isMutating}
                className="px-4 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
                Regenerate
            </button>
        </div>
      </div>
      
      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative bg-white">
        {activeTab === 'explorer' && (
            <ApiEndpointExplorer spec={apiSpec.specification_json} />
        )}
        {(activeTab === 'json' || activeTab === 'yaml') && (
            <ApiCodeViewer spec={apiSpec.specification_json} format={activeTab} />
        )}
      </div>
    </div>
  );
}
