import React, { useState } from 'react';
import { Database, Loader2, Play } from 'lucide-react';
import { useArchitectureSchema, useGenerateArchitectureSchema } from '../../api';
import { SchemaOverview } from './SchemaOverview';
import { SchemaSqlViewer } from './SchemaSqlViewer';
import { SchemaEditor } from './SchemaEditor';

interface Props {
  projectId: string;
  architectureId: string;
}

export function DatabaseSchemaCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureSchema(projectId, architectureId);
  const { trigger: generateSchema, isMutating: isGenerating } = useGenerateArchitectureSchema(projectId, architectureId);
  
  const dbSchema = data?.data;
  const [additionalReqs, setAdditionalReqs] = useState('');
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState<'overview' | 'editor' | 'sql'>('overview');

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-gray-100 rounded-xl"></div>;
  }

  const handleGenerate = async () => {
    setError('');
    try {
      await generateSchema({ additional_requirements: additionalReqs });
      mutate();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Generation failed.');
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Architecting Database Schema...</h3>
        <p className="text-sm text-gray-500">Analyzing entities, normalizing tables, and generating optimized SQL.</p>
      </div>
    );
  }

  if (!dbSchema) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
            <Database className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Database Schema</h2>
        </div>
        <p className="text-gray-500 mb-6">
          Generate a production-ready database design based on your project's MVP requirements and industry.
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium">{error}</div>}

        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Additional Requirements (Optional)</label>
            <textarea 
              value={additionalReqs}
              onChange={e => setAdditionalReqs(e.target.value)}
              placeholder="E.g., The application must support multi-tenancy. Agents can manage leads and properties..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
            />
          </div>
          <button 
            onClick={handleGenerate}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            Generate Schema
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
            <Database className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Database Schema</h2>
        </div>
        
        <div className="flex bg-gray-200/50 p-1 rounded-lg">
          {(['overview', 'editor', 'sql'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 text-sm font-bold rounded-md capitalize transition-colors ${
                activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="p-0">
        {activeTab === 'overview' && <SchemaOverview schemaJson={dbSchema.schema_json} />}
        {activeTab === 'editor' && <SchemaEditor projectId={projectId} architectureId={architectureId} dbSchema={dbSchema} onSaved={mutate} />}
        {activeTab === 'sql' && <SchemaSqlViewer sqlDdl={dbSchema.sql_ddl} />}
      </div>
    </div>
  );
}
