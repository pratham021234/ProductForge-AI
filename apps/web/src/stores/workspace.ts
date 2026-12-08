import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url: string | null;
  owner_id: string;
  created_at?: string;
  updated_at?: string;
}

interface WorkspaceState {
  activeWorkspaceId: string | null;
  organizations: Organization[];
  hasLoadedOrganizations: boolean;
  setActiveWorkspace: (id: string | null) => void;
  setOrganizations: (orgs: Organization[]) => void;
  clearWorkspace: () => void;
}

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      activeWorkspaceId: null,
      organizations: [],
      hasLoadedOrganizations: false,
      setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),
      setOrganizations: (orgs) =>
        set((state) => {
          const validCurrent =
            state.activeWorkspaceId && orgs.some((org) => org.id === state.activeWorkspaceId)
              ? state.activeWorkspaceId
              : null;
          const resolvedId = validCurrent ?? (orgs.length > 0 ? orgs[0].id : null);
          return {
            organizations: orgs,
            activeWorkspaceId: resolvedId,
            hasLoadedOrganizations: true,
          };
        }),
      clearWorkspace: () =>
        set({
          activeWorkspaceId: null,
          organizations: [],
          hasLoadedOrganizations: false,
        }),
    }),
    {
      name: 'workspace-storage',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        activeWorkspaceId: state.activeWorkspaceId,
      }),
    }
  )
);
