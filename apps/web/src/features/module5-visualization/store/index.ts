import { create } from 'zustand';
import { VisFeature } from '../types';

export type VisTab = 'overview' | 'matrix' | 'moscow' | 'timeline' | 'explorer' | 'insights';

interface Module5VisState {
  activeTab: VisTab;
  setActiveTab: (tab: VisTab) => void;
  selectedFeature: VisFeature | null;
  setSelectedFeature: (feature: VisFeature | null) => void;
}

export const useModule5VisStore = create<Module5VisState>((set) => ({
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedFeature: null,
  setSelectedFeature: (feature) => set({ selectedFeature: feature }),
}));
