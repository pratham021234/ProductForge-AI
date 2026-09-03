import { create } from 'zustand';
import { Module5ExtractedFeature } from '../types';

interface Module5FeatureState {
  selectedFeature: Module5ExtractedFeature | null;
  setSelectedFeature: (feature: Module5ExtractedFeature | null) => void;
  isDrawerOpen: boolean;
  setDrawerOpen: (isOpen: boolean) => void;
}

export const useModule5FeatureStore = create<Module5FeatureState>((set) => ({
  selectedFeature: null,
  setSelectedFeature: (feature) => set({ selectedFeature: feature, isDrawerOpen: !!feature }),
  isDrawerOpen: false,
  setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
}));
