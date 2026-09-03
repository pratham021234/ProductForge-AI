import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { useArchitectureStack } from '../../api';
import { TechStackForm } from './TechStackForm';
import { TechStackResult } from './TechStackResult';
import { TechStackLoading } from './TechStackLoading';

interface Props {
  projectId: string;
  architectureId: string;
}

export function TechStackCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureStack(projectId, architectureId);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const stack = data?.data;
  
  // Local state to toggle form if they want to regenerate
  const [showForm, setShowForm] = useState(false);

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-gray-100 rounded-xl"></div>;
  }

  if (isGenerating) {
    return <TechStackLoading />;
  }

  // If there's no stack, or they explicitly clicked "Regenerate" to show form
  if (!stack || showForm) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Tech Stack Recommendation</h2>
        </div>
        {!stack && (
          <p className="text-gray-500 mb-6">
            No technology stack has been generated yet. Tell ProductForge about your product and we'll recommend an appropriate technology stack.
          </p>
        )}
        <TechStackForm 
          projectId={projectId} 
          architectureId={architectureId} 
          existingStack={stack}
          onGenerateStart={() => setIsGenerating(true)}
          onGenerateComplete={() => {
            setIsGenerating(false);
            setShowForm(false);
            mutate();
          }}
          onCancel={stack ? () => setShowForm(false) : undefined}
        />
      </div>
    );
  }

  // Display the Result
  return (
    <TechStackResult 
      stack={stack} 
      onRegenerate={() => setShowForm(true)} 
    />
  );
}
