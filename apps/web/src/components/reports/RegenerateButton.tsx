'use client';

import React, { useState } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface RegenerateButtonProps {
  sectionName: string;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function RegenerateButton({ sectionName, onRegenerate, isGenerating }: RegenerateButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  if (showConfirm) {
    return (
      <div className="flex items-center gap-3 bg-red-50 p-2 rounded-lg border border-red-100">
        <AlertTriangle className="w-4 h-4 text-red-600" />
        <span className="text-xs text-red-800 font-medium">Regenerate {sectionName}?</span>
        <div className="flex items-center gap-2 ml-2">
          <button 
            onClick={() => setShowConfirm(false)}
            className="text-xs px-2 py-1 bg-white text-gray-600 rounded hover:bg-gray-50 border transition"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              setShowConfirm(false);
              onRegenerate();
            }}
            className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition shadow-sm"
          >
            Confirm
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      disabled={isGenerating}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition border border-transparent hover:border-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-indigo-600' : ''}`} />
      {isGenerating ? 'Regenerating...' : 'Regenerate Section'}
    </button>
  );
}
