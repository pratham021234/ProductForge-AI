import React, { useState } from 'react';
import { useArchitectureStore } from '../store';
import { useDeleteArchitecture } from '../api';
import { Loader2, AlertTriangle } from 'lucide-react';

export function DeleteArchitectureDialog({ projectId, onSuccess }: { projectId: string, onSuccess: () => void }) {
  const { isDeleteDialogOpen, closeDeleteDialog, selectedArchitecture } = useArchitectureStore();
  const { trigger: deleteArch, isMutating } = useDeleteArchitecture(projectId);
  const [error, setError] = useState('');

  if (!isDeleteDialogOpen || !selectedArchitecture) return null;

  const handleDelete = async () => {
    try {
      await deleteArch(selectedArchitecture.id);
      onSuccess();
      closeDeleteDialog();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to delete architecture.');
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden p-6 text-center">
        
        <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600" />
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Architecture?</h3>
        <p className="text-sm text-gray-500 mb-6">
          Are you sure you want to delete <span className="font-bold text-gray-900">{selectedArchitecture.version}</span>? This action cannot be undone and all associated system designs will be lost.
        </p>

        {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

        <div className="flex justify-center gap-3">
          <button onClick={closeDeleteDialog} className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleDelete} 
            disabled={isMutating} 
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
          >
            {isMutating && <Loader2 className="w-4 h-4 animate-spin" />}
            Yes, Delete
          </button>
        </div>

      </div>
    </div>
  );
}
