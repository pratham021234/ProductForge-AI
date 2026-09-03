import React from 'react';
import { Feature } from '../types';
import { FeatureCard } from './FeatureCard';
import { LayoutGrid } from 'lucide-react';

export function FeatureList({ features, projectId }: { features: Feature[], projectId: string }) {
  if (!features || features.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 border-dashed rounded-lg p-8 text-center text-gray-500">
        <LayoutGrid className="w-8 h-8 mx-auto text-gray-300 mb-2" />
        <p className="text-sm">No features in this group yet.</p>
        <p className="text-xs text-gray-400 mt-1">Click "Add Feature" to create one.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 mt-4">
      {features.map((feature) => (
        <FeatureCard key={feature.id} feature={feature} projectId={projectId} />
      ))}
    </div>
  );
}
