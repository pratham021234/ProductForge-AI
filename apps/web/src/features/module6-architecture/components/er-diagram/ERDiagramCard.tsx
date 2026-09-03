import React, { useState } from 'react';
import { Share2, Loader2, Play, AlertCircle } from 'lucide-react';
import { useArchitectureERDiagram, useGenerateArchitectureERDiagram } from '../../api';
import { ERDiagramViewer } from './ERDiagramViewer';

interface Props {
  projectId: string;
  architectureId: string;
}

export function ERDiagramCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureERDiagram(projectId, architectureId);
  const { trigger: generateDiagram, isMutating } = useGenerateArchitectureERDiagram(projectId, architectureId);
  
  const [error, setError] = useState('');
  
  const erDiagram = data?.data;

  const handleGenerate = async () => {
    setError('');
    try {
      await generateDiagram();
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
        <h3 className="text-lg font-bold text-gray-900 mb-2">Generating ER Diagram...</h3>
        <p className="text-sm text-gray-500">Parsing database schema and compiling Mermaid layout.</p>
      </div>
    );
  }

  if (!erDiagram) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
            <Share2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Entity Relationship Diagram</h2>
        </div>
        <p className="text-gray-500 mb-6">
          Automatically generate a visual ER diagram from your defined Database Schema. You must generate a Database Schema first.
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {error}</div>}

        <button 
          onClick={handleGenerate}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Generate Diagram
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
      <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">ER Diagram</h2>
            <div className="text-xs text-gray-500 flex items-center gap-3">
              <span>{erDiagram.diagram_metadata.entities} Entities</span>
              <span>{erDiagram.diagram_metadata.relationships} Relationships</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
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
      
      {/* Viewer */}
      <div className="bg-gray-50 relative border-b border-gray-100" style={{ height: '600px' }}>
        <ERDiagramViewer mermaidCode={erDiagram.mermaid_code} />
      </div>
    </div>
  );
}
