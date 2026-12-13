import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { RegisterInput, LoginInput } from "@/schemas/auth.schema";

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    emailVerified?: boolean;
  };
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/register", input);
  },

  async login(input: LoginInput): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/login", input);
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    return api.post<AuthResponse>("/auth/refresh", { refreshToken });
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout", {});
    } finally {
      useAuthStore.getState().clearAuth();
    }
  },

  setSession(user: AuthResponse["user"], tokens: { accessToken: string; refreshToken: string }) {
    useAuthStore.getState().setAuth(user, tokens);
  },
};
