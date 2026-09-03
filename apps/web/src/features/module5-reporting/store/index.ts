import { create } from 'zustand';
import { Module5Report } from '../types';

interface ReportingState {
  selectedReport: Module5Report | null;
  setSelectedReport: (report: Module5Report | null) => void;
}

export const useReportingStore = create<ReportingState>((set) => ({
  selectedReport: null,
  setSelectedReport: (report) => set({ selectedReport: report }),
}));
