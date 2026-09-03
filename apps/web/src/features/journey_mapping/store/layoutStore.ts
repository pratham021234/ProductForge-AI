import { create } from 'zustand';

export type JourneyLayout = 'vertical' | 'horizontal' | 'card' | 'flow';

interface LayoutState {
  currentLayout: JourneyLayout;
  setLayout: (layout: JourneyLayout) => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  currentLayout: 'vertical',
  setLayout: (layout) => set({ currentLayout: layout }),
}));
