import { create } from 'zustand';

export type ReportTab =
  | 'overview'
  | 'templates'
  | 'analytics'
  | 'timeline'
  | 'history';

interface ReportStore {
  activeTab: ReportTab;
  setActiveTab: (tab: ReportTab) => void;
  selectedTemplateId: string | null;
  setSelectedTemplateId: (id: string | null) => void;
  isPresentationMode: boolean;
  setIsPresentationMode: (val: boolean) => void;
  isExportModalOpen: boolean;
  setIsExportModalOpen: (val: boolean) => void;
  isShareModalOpen: boolean;
  setIsShareModalOpen: (val: boolean) => void;
  isCompareModalOpen: boolean;
  setIsCompareModalOpen: (val: boolean) => void;
  selectedVersionIds: [string | null, string | null];
  setSelectedVersionIds: (ids: [string | null, string | null]) => void;
}

export const useReportStore = create<ReportStore>((set) => ({
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedTemplateId: null,
  setSelectedTemplateId: (id) => set({ selectedTemplateId: id }),
  isPresentationMode: false,
  setIsPresentationMode: (val) => set({ isPresentationMode: val }),
  isExportModalOpen: false,
  setIsExportModalOpen: (val) => set({ isExportModalOpen: val }),
  isShareModalOpen: false,
  setIsShareModalOpen: (val) => set({ isShareModalOpen: val }),
  isCompareModalOpen: false,
  setIsCompareModalOpen: (val) => set({ isCompareModalOpen: val }),
  selectedVersionIds: [null, null],
  setSelectedVersionIds: (ids) => set({ selectedVersionIds: ids }),
}));
