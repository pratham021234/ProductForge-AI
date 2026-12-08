import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active?: boolean;
  is_verified: boolean;
  display_name?: string | null;
  avatar_url?: string | null;
  platform_role?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type SessionStatus = 'idle' | 'checking' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  // Kept strictly in memory — never written to localStorage or sessionStorage.
  // Session persistence relies on the backend HttpOnly `pf_refresh_token` cookie.
  accessToken: string | null;
  sessionStatus: SessionStatus;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string | null) => void;
  setUser: (user: User | null) => void;
  setSessionStatus: (status: SessionStatus) => void;
  logout: () => void;
}

function purgeLegacyStorageTokens() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('auth-storage');
    window.localStorage.removeItem('token');
    window.sessionStorage.removeItem('auth-storage');
    window.sessionStorage.removeItem('token');
  } catch {
    // Ignore storage access restrictions
  }
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  accessToken: null,
  sessionStatus: 'idle',
  setAuth: (user, accessToken) => {
    purgeLegacyStorageTokens();
    set({
      user,
      accessToken,
      sessionStatus: 'authenticated',
    });
  },
  setAccessToken: (accessToken) =>
    set((state) => ({
      accessToken,
      sessionStatus: accessToken ? 'authenticated' : state.sessionStatus,
    })),
  setUser: (user) => set({ user }),
  setSessionStatus: (sessionStatus) => set({ sessionStatus }),
  logout: () => {
    purgeLegacyStorageTokens();
    set({
      user: null,
      accessToken: null,
      sessionStatus: 'unauthenticated',
    });
  },
}));
