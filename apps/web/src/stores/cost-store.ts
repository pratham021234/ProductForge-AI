import { create } from 'zustand';

export type CostTab =
  | 'overview'
  | 'breakdown'
  | 'scenarios'
  | 'team'
  | 'timeline'
  | 'drivers'
  | 'recommendations'
  | 'trends'
  | 'export';

interface CostStore {
  activeTab: CostTab;
  setActiveTab: (tab: CostTab) => void;
  selectedScenarioId: string;
  setSelectedScenarioId: (id: string) => void;
  currency: string;
  setCurrency: (curr: string) => void;
}

export const useCostStore = create<CostStore>((set) => ({
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedScenarioId: 'startup',
  setSelectedScenarioId: (id) => set({ selectedScenarioId: id }),
  currency: 'USD',
  setCurrency: (curr) => set({ currency: curr }),
}));
