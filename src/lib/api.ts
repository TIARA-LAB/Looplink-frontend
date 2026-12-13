import { ApiClient } from "./apiClient";
import { useAuthStore } from "../store/auth";

let client: ApiClient | null = null;

export function getApiClient(): ApiClient {
  if (!client) {
    client = new ApiClient({
      baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1",
      getAccessToken: () => useAuthStore.getState().tokens?.accessToken ?? null,
      onUnauthenticated: () => {
        useAuthStore.getState().clearAuth();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      },
    });
  }
  return client;
}

export const api = getApiClient();
