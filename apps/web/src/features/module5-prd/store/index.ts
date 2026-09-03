import { create } from 'zustand';

interface Module5PRDState {
  selectedPrdId: string | null;
  setSelectedPrdId: (id: string | null) => void;
  isGeneratingMode: boolean;
  setIsGeneratingMode: (isGen: boolean) => void;
}

export const useModule5PRDStore = create<Module5PRDState>((set) => ({
  selectedPrdId: null,
  setSelectedPrdId: (id) => set({ selectedPrdId: id }),
  isGeneratingMode: false,
  setIsGeneratingMode: (isGen) => set({ isGeneratingMode: isGen }),
}));
