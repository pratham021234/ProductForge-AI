'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProject, useUpdateProject } from '@/hooks/useProjects';

export default function EditProjectPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: project, isLoading } = useProject(id as string);
  const updateMutation = useUpdateProject(id as string);
  
  const [formData, setFormData] = useState({
    name: '', description: '', industry: '', country: '', target_market: '', status: ''
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name, description: project.description || '', industry: project.industry,
        country: project.country, target_market: project.target_market, status: project.status
      });
    }
  }, [project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData, {
      onSuccess: () => {
        router.push(`/dashboard/projects/${id}`);
      }
    });
  };

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Project</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium leading-6 text-gray-900">Project Name *</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
          </div>
          <div>
            <label className="block text-sm font-medium leading-6 text-gray-900">Description</label>
            <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium leading-6 text-gray-900">Industry *</label>
              <input required type="text" value={formData.industry} onChange={e => setFormData({...formData, industry: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
            </div>
            <div>
              <label className="block text-sm font-medium leading-6 text-gray-900">Country *</label>
              <input required type="text" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Target Market *</label>
                <input required type="text" value={formData.target_market} onChange={e => setFormData({...formData, target_market: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300" />
            </div>
            <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300">
                    <option value="Draft">Draft</option>
                    <option value="Researching">Researching</option>
                    <option value="Planning">Planning</option>
                    <option value="Building">Building</option>
                    <option value="Launched">Launched</option>
                </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={() => router.back()} className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300">Cancel</button>
            <button type="submit" disabled={updateMutation.isPending} className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">{updateMutation.isPending ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
