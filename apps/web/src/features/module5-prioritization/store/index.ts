import { create } from 'zustand';
import { Module5FeaturePriority } from '../types';

interface Module5PrioritizationState {
  activeTab: 'all' | 'must' | 'should' | 'could' | 'wont';
  setActiveTab: (tab: 'all' | 'must' | 'should' | 'could' | 'wont') => void;
  selectedPriority: Module5FeaturePriority | null;
  setSelectedPriority: (priority: Module5FeaturePriority | null) => void;
}

export const useModule5PrioritizationStore = create<Module5PrioritizationState>((set) => ({
  activeTab: 'all',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedPriority: null,
  setSelectedPriority: (priority) => set({ selectedPriority: priority }),
}));
