import { create } from 'zustand';
import { Architecture } from '../types';

interface ArchitectureState {
  isFormModalOpen: boolean;
  selectedArchitecture: Architecture | null;
  isDeleteDialogOpen: boolean;
  
  openCreateModal: () => void;
  openEditModal: (arch: Architecture) => void;
  closeFormModal: () => void;
  
  openDeleteDialog: (arch: Architecture) => void;
  closeDeleteDialog: () => void;
}

export const useArchitectureStore = create<ArchitectureState>((set) => ({
  isFormModalOpen: false,
  selectedArchitecture: null,
  isDeleteDialogOpen: false,

  openCreateModal: () => set({ isFormModalOpen: true, selectedArchitecture: null }),
  openEditModal: (arch) => set({ isFormModalOpen: true, selectedArchitecture: arch }),
  closeFormModal: () => set({ isFormModalOpen: false, selectedArchitecture: null }),

  openDeleteDialog: (arch) => set({ isDeleteDialogOpen: true, selectedArchitecture: arch }),
  closeDeleteDialog: () => set({ isDeleteDialogOpen: false, selectedArchitecture: null }),
}));
