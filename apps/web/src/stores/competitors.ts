import { create } from 'zustand';

interface CompetitorUIState {
  viewMode: 'grid' | 'table';
  setViewMode: (mode: 'grid' | 'table') => void;
  selectedCompetitorId: string | null;
  setSelectedCompetitorId: (id: string | null) => void;
}

export const useCompetitorStore = create<CompetitorUIState>((set) => ({
  viewMode: 'grid',
  setViewMode: (mode) => set({ viewMode: mode }),
  selectedCompetitorId: null,
  setSelectedCompetitorId: (id) => set({ selectedCompetitorId: id }),
}));
