import React, { useState, useEffect } from 'react';
import { useMVPUIStore } from '../store/uiStore';
import { 
  useCreateFeatureGroup, useUpdateFeatureGroup, 
  useCreateFeature, useUpdateFeature 
} from '../api';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 bg-white p-1 rounded-md shadow-sm border border-gray-200"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export function MVPForms({ projectId, mvpPlanId }: { projectId: string, mvpPlanId: string }) {
  const store = useMVPUIStore();

  const createGroup = useCreateFeatureGroup(projectId);
  const updateGroup = useUpdateFeatureGroup(projectId);
  const createFeature = useCreateFeature(projectId);
  const updateFeature = useUpdateFeature(projectId);

  // Group Form State
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');

  // Feature Form State
  const [featureTitle, setFeatureTitle] = useState('');
  const [featureDesc, setFeatureDesc] = useState('');
  const [featurePriority, setFeaturePriority] = useState('medium');
  const [featureEffort, setFeatureEffort] = useState('m');

  // Sync Edit States
  useEffect(() => {
    if (store.editingGroup) {
      setGroupName(store.editingGroup.name);
      setGroupDesc(store.editingGroup.description || '');
    } else {
      setGroupName(''); setGroupDesc('');
    }
  }, [store.editingGroup]);

  useEffect(() => {
    if (store.editingFeature) {
      setFeatureTitle(store.editingFeature.title);
      setFeatureDesc(store.editingFeature.description || '');
      setFeaturePriority(store.editingFeature.priority || 'medium');
      setFeatureEffort(store.editingFeature.estimated_effort || 'm');
    } else {
      setFeatureTitle(''); setFeatureDesc(''); setFeaturePriority('medium'); setFeatureEffort('m');
    }
  }, [store.editingFeature]);

  // Handlers
  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (store.editingGroup) {
      updateGroup.mutate({ id: store.editingGroup.id, payload: { name: groupName, description: groupDesc } }, {
        onSuccess: () => store.closeEditGroupModal()
      });
    } else {
      createGroup.mutate({ mvpPlanId, payload: { name: groupName, description: groupDesc } }, {
        onSuccess: () => store.closeAddGroupModal()
      });
    }
  };

  const handleSaveFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (store.editingFeature) {
      updateFeature.mutate({ 
        id: store.editingFeature.id, 
        payload: { title: featureTitle, description: featureDesc, priority: featurePriority, estimated_effort: featureEffort } 
      }, {
        onSuccess: () => store.closeEditFeatureModal()
      });
    } else if (store.addingFeatureToGroupId) {
      createFeature.mutate({ 
        groupId: store.addingFeatureToGroupId, 
        payload: { title: featureTitle, description: featureDesc, priority: featurePriority, estimated_effort: featureEffort } 
      }, {
        onSuccess: () => store.closeAddFeatureModal()
      });
    }
  };

  return (
    <>
      {/* Add/Edit Group Modal */}
      <Modal 
        isOpen={store.isAddGroupModalOpen || !!store.editingGroup} 
        onClose={store.editingGroup ? store.closeEditGroupModal : store.closeAddGroupModal}
        title={store.editingGroup ? "Edit Feature Group" : "Create Feature Group"}
      >
        <form onSubmit={handleSaveGroup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
            <input required value={groupName} onChange={e => setGroupName(e.target.value)} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. Core Features" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea value={groupDesc} onChange={e => setGroupDesc(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Brief description..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={store.editingGroup ? store.closeEditGroupModal : store.closeAddGroupModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={createGroup.isPending || updateGroup.isPending} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">Save Group</button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Feature Modal */}
      <Modal 
        isOpen={!!store.addingFeatureToGroupId || !!store.editingFeature} 
        onClose={store.editingFeature ? store.closeEditFeatureModal : store.closeAddFeatureModal}
        title={store.editingFeature ? "Edit Feature" : "Add Feature"}
      >
        <form onSubmit={handleSaveFeature} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Feature Title</label>
            <input required value={featureTitle} onChange={e => setFeatureTitle(e.target.value)} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. User Registration" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea value={featureDesc} onChange={e => setFeatureDesc(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="Detailed user story or requirements..." />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select value={featurePriority} onChange={e => setFeaturePriority(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Effort Estimate</label>
              <select value={featureEffort} onChange={e => setFeatureEffort(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white">
                <option value="xs">XS (Very Small)</option>
                <option value="s">S (Small)</option>
                <option value="m">M (Medium)</option>
                <option value="l">L (Large)</option>
                <option value="xl">XL (Very Large)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
            <button type="button" onClick={store.editingFeature ? store.closeEditFeatureModal : store.closeAddFeatureModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={createFeature.isPending || updateFeature.isPending} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">Save Feature</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
