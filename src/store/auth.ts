import { create } from "zustand";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  emailVerified?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  organizationId: string | null;
  setAuth: (user: User, tokens: AuthTokens) => void;
  setOrganization: (organizationId: string | null) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  organizationId: null,
  setAuth: (user: User, tokens: AuthTokens) =>
    set({
      user,
      tokens,
      isAuthenticated: true,
      isLoading: false,
    }),
  setOrganization: (organizationId: string | null) =>
    set({ organizationId }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  logout: () =>
    set({
      user: null,
      tokens: null,
      isAuthenticated: false,
      organizationId: null,
      isLoading: false,
    }),
  clearAuth: () =>
    set({
      user: null,
      tokens: null,
      isAuthenticated: false,
      organizationId: null,
      isLoading: false,
    }),
}));
