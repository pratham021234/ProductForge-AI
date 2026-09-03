import { create } from 'zustand';

interface CompetitorState {
  viewMode: 'grid' | 'table';
  setViewMode: (mode: 'grid' | 'table') => void;
  selectedCompetitorId: string | null;
  setSelectedCompetitorId: (id: string | null) => void;
}

export const useCompetitorStore = create<CompetitorState>((set) => ({
  viewMode: 'grid',
  setViewMode: (mode) => set({ viewMode: mode }),
  selectedCompetitorId: null,
  setSelectedCompetitorId: (id) => set({ selectedCompetitorId: id }),
}));
