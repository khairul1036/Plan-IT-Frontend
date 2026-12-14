import { API_BASE_URL } from "@/lib/config";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type Envelope<T> = { success?: boolean; message?: string; data: T; error?: string; code?: string };

export type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string | null;
  query?: Record<string, string | number | undefined | null>;
};

export function buildUrl(path: string, query?: RequestOptions["query"]) {
  const url = new URL(API_BASE_URL + path);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

/** Low-level request. Returns the `data` part of the API envelope. */
export async function request<T>(path: string, { body, token, query, headers, ...init }: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      ...init,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Could not reach the PlanIT server. Check your connection and try again.");
  }

  const text = await res.text();
  let json: Envelope<T> | null = null;
  try {
    json = text ? (JSON.parse(text) as Envelope<T>) : null;
  } catch {
    /* non-JSON response */
  }

  if (!res.ok || json?.success === false) {
    const message = json?.message || json?.error || `Request failed (${res.status})`;
    throw new ApiError(res.status, message, json?.code);
  }
  return (json?.data ?? (json as unknown)) as T;
}
