export type ApiClientConfig = {
  baseUrl: string;
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void;
  onUnauthenticated: () => void;
};

type RequestInitExtended = RequestInit & { idempotencyKey?: string };
type ApiEnvelope<T> = { data: T };

export class ApiClient {
  private baseUrl: string;
  private getAccessToken: ApiClientConfig["getAccessToken"];
  private getRefreshToken: ApiClientConfig["getRefreshToken"];
  private setTokens: ApiClientConfig["setTokens"];
  private onUnauthenticated: ApiClientConfig["onUnauthenticated"];
  private refreshInFlight: Promise<boolean> | null = null;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.getAccessToken = config.getAccessToken;
    this.getRefreshToken = config.getRefreshToken;
    this.setTokens = config.setTokens;
    this.onUnauthenticated = config.onUnauthenticated;
  }

  private async refreshSession(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;
    if (!this.refreshInFlight) {
      this.refreshInFlight = (async () => {
        try {
          const response = await fetch(this.baseUrl + "/auth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ refreshToken }),
          });
          if (!response.ok) return false;
          const envelope = await response.json() as ApiEnvelope<{ accessToken: string; refreshToken: string }>;
          if (!envelope.data?.accessToken || !envelope.data?.refreshToken) return false;
          this.setTokens(envelope.data);
          return true;
        } catch {
          return false;
        } finally {
          this.refreshInFlight = null;
        }
      })();
    }
    return this.refreshInFlight;
  }

  private async request<T>(input: string, init: RequestInitExtended = {}, retried = false): Promise<T> {
    const url = input.startsWith("http") ? input : this.baseUrl + input;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };
    const token = this.getAccessToken();
    if (token) headers.Authorization = "Bearer " + token;
    if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
    const body = init.body ? JSON.stringify(init.body) : undefined;
    const response = await fetch(url, { ...init, headers, body, credentials: "include" } as RequestInit);

    if (response.status === 401) {
      if (!retried && await this.refreshSession()) return this.request<T>(input, init, true);
      this.onUnauthenticated();
      throw new ApiError("Your session has expired. Please sign in again.", 401, await response.text().catch(() => ""));
    }
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      let message = "Request failed with status " + response.status;
      let fields: Record<string, string[]> | undefined;
      try {
        const json = JSON.parse(text);
        const rawMessage = json?.message ?? json?.error;
        message = Array.isArray(rawMessage) ? rawMessage.join(", ") : rawMessage || message;
        fields = json?.fields;
      } catch {
        message = text || message;
      }
      throw new ApiError(message, response.status, text, fields);
    }
    if (response.status === 204 || response.headers.get("content-length") === "0") return undefined as T;
    return await response.json() as T;
  }

  get<T>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "GET" });
  }
  post<T>(input: string, body?: unknown, init?: RequestInitExtended) {
    return this.request<T>(input, { ...init, method: "POST", body: body as BodyInit | null | undefined });
  }
  put<T>(input: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "PUT", body: body as BodyInit | null | undefined });
  }
  patch<T>(input: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "PATCH", body: body as BodyInit | null | undefined });
  }
  delete<T>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "DELETE" });
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: string;
  readonly fields?: Record<string, string[]>;
  constructor(message: string, status: number, body: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.fields = fields;
  }
}
