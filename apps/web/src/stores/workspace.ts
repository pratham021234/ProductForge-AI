import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  owner_id: string;
}

interface WorkspaceState {
  activeWorkspaceId: string | null;
  organizations: Organization[];
  setActiveWorkspace: (id: string) => void;
  setOrganizations: (orgs: Organization[]) => void;
  clearWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      activeWorkspaceId: null,
      organizations: [],
      setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),
      setOrganizations: (orgs) => set({ organizations: orgs }),
      clearWorkspace: () => set({ activeWorkspaceId: null, organizations: [] }),
    }),
    {
      name: 'workspace-storage',
    }
  )
);
