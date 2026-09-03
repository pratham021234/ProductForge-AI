import { create } from 'zustand';

export type ArchitectureTab =
  | 'overview'
  | 'system'
  | 'er_diagram'
  | 'database'
  | 'apis'
  | 'infrastructure'
  | 'insights'
  | 'comparison'
  | 'export';

interface ArchitectureStore {
  activeTab: ArchitectureTab;
  setActiveTab: (tab: ArchitectureTab) => void;
  selectedTable: string | null;
  setSelectedTable: (tableName: string | null) => void;
  selectedEndpointId: string | null;
  setSelectedEndpointId: (id: string | null) => void;
  selectedVersion: string;
  setSelectedVersion: (version: string) => void;
  isFullscreenDiagram: boolean;
  setIsFullscreenDiagram: (val: boolean) => void;
}

export const useArchitectureStore = create<ArchitectureStore>((set) => ({
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedTable: null,
  setSelectedTable: (tableName) => set({ selectedTable: tableName }),
  selectedEndpointId: null,
  setSelectedEndpointId: (id) => set({ selectedEndpointId: id }),
  selectedVersion: 'v1.0',
  setSelectedVersion: (version) => set({ selectedVersion: version }),
  isFullscreenDiagram: false,
  setIsFullscreenDiagram: (val) => set({ isFullscreenDiagram: val }),
}));
