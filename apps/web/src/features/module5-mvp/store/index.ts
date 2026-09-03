import { create } from 'zustand';

interface Module5MVPState {
  viewMode: 'kanban' | 'list';
  setViewMode: (mode: 'kanban' | 'list') => void;
  selectedFeatureId: string | null;
  setSelectedFeatureId: (id: string | null) => void;
}

export const useModule5MVPStore = create<Module5MVPState>((set) => ({
  viewMode: 'kanban',
  setViewMode: (mode) => set({ viewMode: mode }),
  selectedFeatureId: null,
  setSelectedFeatureId: (id) => set({ selectedFeatureId: id }),
}));
