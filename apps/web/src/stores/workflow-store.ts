import { create } from 'zustand';

export type WorkflowViewTab = 'graph' | 'timeline' | 'logs' | 'metrics' | 'history';

interface WorkflowStore {
  activeTab: WorkflowViewTab;
  setActiveTab: (tab: WorkflowViewTab) => void;
  selectedAgentId: string | null;
  setSelectedAgentId: (id: string | null) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  zoomLevel: number;
  setZoomLevel: (zoom: number | ((prev: number) => number)) => void;
  logFilterLevel: string;
  setLogFilterLevel: (lvl: string) => void;
  logSearchQuery: string;
  setLogSearchQuery: (query: string) => void;
}

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  activeTab: 'graph',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedAgentId: null,
  setSelectedAgentId: (id) => set({ selectedAgentId: id, isDrawerOpen: !!id }),
  isDrawerOpen: false,
  setIsDrawerOpen: (open) => set({ isDrawerOpen: open }),
  zoomLevel: 1.0,
  setZoomLevel: (zoom) =>
    set((state) => ({
      zoomLevel: typeof zoom === 'function' ? zoom(state.zoomLevel) : zoom,
    })),
  logFilterLevel: 'ALL',
  setLogFilterLevel: (lvl) => set({ logFilterLevel: lvl }),
  logSearchQuery: '',
  setLogSearchQuery: (query) => set({ logSearchQuery: query }),
}));
