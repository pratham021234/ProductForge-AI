import { create } from 'zustand';

interface DashboardUIState {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  setSortConfig: (config: { key: string; direction: 'asc' | 'desc' } | null) => void;
}

export const useDashboardStore = create<DashboardUIState>((set) => ({
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  activeFilter: null,
  setActiveFilter: (filter) => set({ activeFilter: filter }),
  sortConfig: null,
  setSortConfig: (config) => set({ sortConfig: config }),
}));
