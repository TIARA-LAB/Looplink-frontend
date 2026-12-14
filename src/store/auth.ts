import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  emailVerified?: boolean;
}
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
export interface OrganizationAccess {
  id: string;
  name: string;
  role: string;
}
interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  organizations: OrganizationAccess[];
  isAuthenticated: boolean;
  isLoading: boolean;
  organizationId: string | null;
  setAuth: (user: User, tokens: AuthTokens, organizations?: OrganizationAccess[]) => void;
  setUser: (user: User) => void;
  setTokens: (tokens: AuthTokens) => void;
  setOrganization: (organizationId: string | null) => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      organizations: [],
      isAuthenticated: false,
      isLoading: true,
      organizationId: null,
      setAuth: (user, tokens, organizations = []) =>
        set({ user, tokens, organizations, isAuthenticated: true, isLoading: false }),
      setUser: (user) => set({ user }),
      setTokens: (tokens) => set({ tokens }),
      setOrganization: (organizationId) => set({ organizationId }),
      setLoading: (isLoading) => set({ isLoading }),
      clearAuth: () =>
        set({ user: null, tokens: null, organizations: [], isAuthenticated: false, organizationId: null, isLoading: false }),
      logout: () =>
        set({ user: null, tokens: null, organizations: [], isAuthenticated: false, organizationId: null, isLoading: false }),
    }),
    {
      name: "looplink-session",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        organizations: state.organizations,
        isAuthenticated: state.isAuthenticated,
        organizationId: state.organizationId,
      }),
      onRehydrateStorage: () => (state) => state?.setLoading(false),
    },
  ),
);
