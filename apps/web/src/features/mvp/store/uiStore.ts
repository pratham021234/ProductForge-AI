import { create } from 'zustand';
import { Feature, FeatureGroup } from '../types';

type MVPUIState = {
  // Add Group Modal
  isAddGroupModalOpen: boolean;
  openAddGroupModal: () => void;
  closeAddGroupModal: () => void;
  
  // Edit Group Modal
  editingGroup: FeatureGroup | null;
  openEditGroupModal: (group: FeatureGroup) => void;
  closeEditGroupModal: () => void;

  // Add Feature Modal
  addingFeatureToGroupId: string | null;
  openAddFeatureModal: (groupId: string) => void;
  closeAddFeatureModal: () => void;

  // Edit Feature Modal
  editingFeature: Feature | null;
  openEditFeatureModal: (feature: Feature) => void;
  closeEditFeatureModal: () => void;
};

export const useMVPUIStore = create<MVPUIState>((set) => ({
  isAddGroupModalOpen: false,
  openAddGroupModal: () => set({ isAddGroupModalOpen: true }),
  closeAddGroupModal: () => set({ isAddGroupModalOpen: false }),

  editingGroup: null,
  openEditGroupModal: (group) => set({ editingGroup: group }),
  closeEditGroupModal: () => set({ editingGroup: null }),

  addingFeatureToGroupId: null,
  openAddFeatureModal: (groupId) => set({ addingFeatureToGroupId: groupId }),
  closeAddFeatureModal: () => set({ addingFeatureToGroupId: null }),

  editingFeature: null,
  openEditFeatureModal: (feature) => set({ editingFeature: feature }),
  closeEditFeatureModal: () => set({ editingFeature: null }),
}));
