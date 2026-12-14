import { ApiClient } from "./apiClient";
import { useAuthStore } from "@/store/auth";

let client: ApiClient | null = null;
export function getApiClient(): ApiClient {
  if (!client) {
    client = new ApiClient({
      baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "/api/backend",
      getAccessToken: () => useAuthStore.getState().tokens?.accessToken ?? null,
      getRefreshToken: () => useAuthStore.getState().tokens?.refreshToken ?? null,
      setTokens: (tokens) => useAuthStore.getState().setTokens(tokens),
      onUnauthenticated: () => {
        useAuthStore.getState().clearAuth();
        if (typeof window !== "undefined") window.location.href = "/login";
      },
    });
  }
  return client;
}
export const api = getApiClient();
