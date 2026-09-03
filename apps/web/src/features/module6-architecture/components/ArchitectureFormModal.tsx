import React, { useState, useEffect } from 'react';
import { useArchitectureStore } from '../store';
import { useCreateArchitecture, useUpdateArchitecture } from '../api';
import { X, Loader2 } from 'lucide-react';

export function ArchitectureFormModal({ projectId, onSuccess }: { projectId: string, onSuccess: () => void }) {
  const { isFormModalOpen, closeFormModal, selectedArchitecture } = useArchitectureStore();
  const isEditing = !!selectedArchitecture;

  const { trigger: createArch, isMutating: isCreating } = useCreateArchitecture(projectId);
  const { trigger: updateArch, isMutating: isUpdating } = useUpdateArchitecture(projectId, selectedArchitecture?.id || '');

  const isMutating = isCreating || isUpdating;

  const [formData, setFormData] = useState({ title: '', version: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedArchitecture) {
      setFormData({
        title: selectedArchitecture.title,
        version: selectedArchitecture.version,
        description: selectedArchitecture.description || ''
      });
    } else {
      setFormData({ title: '', version: '', description: '' });
    }
    setError('');
  }, [selectedArchitecture, isFormModalOpen]);

  if (!isFormModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isEditing) {
        await updateArch(formData);
      } else {
        await createArch(formData);
      }
      onSuccess();
      closeFormModal();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'An error occurred while saving.');
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Edit Architecture' : 'Create Architecture'}
          </h2>
          <button onClick={closeFormModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium">{error}</div>}
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Architecture Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              placeholder="e.g., Initial MVP Architecture"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Version</label>
            <input
              type="text"
              required
              value={formData.version}
              onChange={(e) => setFormData({...formData, version: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              placeholder="e.g., v1.0"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
              placeholder="Optional overview of this architectural iteration..."
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
            <button type="button" onClick={closeFormModal} className="px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isMutating} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50">
              {isMutating && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Architecture'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
