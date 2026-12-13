export type ApiClientConfig = {
  baseUrl: string;
  getAccessToken: () => string | null;
  onUnauthenticated: () => void;
};

type RequestInitExtended = RequestInit & {
  idempotencyKey?: string;
};

export class ApiClient {
  private baseUrl: string;
  private getAccessToken: () => string | null;
  private onUnauthenticated: () => void;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl;
    this.getAccessToken = config.getAccessToken;
    this.onUnauthenticated = config.onUnauthenticated;
  }

  private async request<T>(
    input: string,
    init: RequestInitExtended = {}
  ): Promise<T> {
    const url = input.startsWith("http") ? input : `${this.baseUrl}${input}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };

    const token = this.getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    if (init.idempotencyKey) {
      headers["Idempotency-Key"] = init.idempotencyKey;
    }

    const body = init.body ? JSON.stringify(init.body) : undefined;

    const res = await fetch(url, {
      ...init,
      headers,
      body,
      credentials: "include",
    } as RequestInit);

    if (res.status === 401) {
      this.onUnauthenticated();
      throw new ApiError("Unauthorized", 401, await res.text().catch(() => ""));
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let message = `Request failed with status ${res.status}`;
      let fields: Record<string, string[]> | undefined;
      try {
        const json = JSON.parse(text);
        message = json?.message || json?.error || message;
        fields = json?.fields;
      } catch {
        message = text || message;
      }
      throw new ApiError(message, res.status, text, fields);
    }

    if (res.status === 204 || res.headers.get("content-length") === "0") {
      return undefined as unknown as T;
    }

    const json = await res.json();
    return json as T;
  }

  get<T>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "GET" });
  }

  post<T>(
    input: string,
    body?: unknown,
    init?: RequestInitExtended
  ) {
    return this.request<T>(input, {
      ...init,
      method: "POST",
      body: body as BodyInit | null | undefined,
    });
  }

  put<T>(
    input: string,
    body?: unknown,
    init?: RequestInit
  ) {
    return this.request<T>(input, {
      ...init,
      method: "PUT",
      body: body as BodyInit | null | undefined,
    });
  }

  patch<T>(
    input: string,
    body?: unknown,
    init?: RequestInit
  ) {
    return this.request<T>(input, {
      ...init,
      method: "PATCH",
      body: body as BodyInit | null | undefined,
    });
  }

  delete<T>(input: string, init?: RequestInit) {
    return this.request<T>(input, { ...init, method: "DELETE" });
  }
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly body: string;
  public readonly fields?: Record<string, string[]>;

  constructor(message: string, status: number, body: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.fields = fields;
  }
}
