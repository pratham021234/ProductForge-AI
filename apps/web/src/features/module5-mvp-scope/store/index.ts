import { create } from 'zustand';

interface Module5MVPScopeState {
  viewMode: 'cards' | 'list';
  setViewMode: (mode: 'cards' | 'list') => void;
}

export const useModule5MVPScopeStore = create<Module5MVPScopeState>((set) => ({
  viewMode: 'cards',
  setViewMode: (mode) => set({ viewMode: mode }),
}));
