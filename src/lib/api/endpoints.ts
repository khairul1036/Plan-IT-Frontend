"use client";

import { request, ApiError, type RequestOptions } from "./client";
import { tokenStore } from "@/lib/auth-storage";
import type { Booking, Itinerary, Pagination, PaymentIntentResponse, PricePreview, User } from "@/lib/types";

export type AuthTokens = { access_token: string; refresh_token: string };

/** Pull tokens/user out of whatever shape the auth endpoints return. */
export function extractAuth(data: unknown): { tokens: AuthTokens | null; user: User | null } {
  const d = (data ?? {}) as Record<string, unknown>;
  const t = (d.tokens ?? d) as Record<string, unknown>;
  const access = (t.access_token ?? t.accessToken ?? d.token) as string | undefined;
  const refresh = (t.refresh_token ?? t.refreshToken) as string | undefined;
  return {
    tokens: access ? { access_token: access, refresh_token: refresh ?? "" } : null,
    user: (d.user as User) ?? null,
  };
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const refresh_token = tokenStore.getRefresh();
  if (!refresh_token) return false;
  refreshing ??= request<unknown>("/auth/refresh", { method: "POST", body: { refresh_token } })
    .then((data) => {
      const { tokens } = extractAuth(data);
      if (!tokens) return false;
      tokenStore.set(tokens.access_token, tokens.refresh_token || refresh_token);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// Share identical reads while pending. Only list responses get a short reuse window.
const reads = new Map<string, { result: Promise<unknown>; preparing: boolean }>();
let session: string | null = null;

export function authed<T>(path: string, opts: RequestOptions = {}, preparing = false): Promise<T> {
  const token = tokenStore.getAccess();
  if (session !== token) {
    reads.clear();
    session = token;
  }
  if (opts.method && opts.method !== "GET") {
    reads.clear();
    return send<T>(path, opts).finally(() => reads.clear());
  }
  if (!token || opts.signal || opts.headers) return send<T>(path, opts);

  const key = JSON.stringify([path, opts.query]);
  const existing = reads.get(key);
  if (existing) {
    // A detail read started during session restore is consumed once by the page.
    if (!preparing && existing.preparing) {
      existing.preparing = false;
      existing.result.then(() => {
        if (reads.get(key) === existing) reads.delete(key);
      }, () => {});
    }
    return existing.result as Promise<T>;
  }

  const result = send<T>(path, opts);
  const entry = { result, preparing };
  reads.set(key, entry);
  const remove = () => {
    if (reads.get(key) === entry) reads.delete(key);
  };
  result.then(() => {
    if (path === "/itineraries" || path === "/bookings") setTimeout(remove, 5000);
    else if (entry.preparing) setTimeout(remove, 2000);
    else remove();
  }, remove);
  return result;
}

/** Authenticated request: adds the bearer token and refreshes once on 401. */
async function send<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const token = tokenStore.getAccess();
  try {
    return await request<T>(path, { ...opts, token });
  } catch (err) {
    if (token !== tokenStore.getAccess()) throw err;
    if (err instanceof ApiError && err.status === 401 && (await refreshTokens())) {
      return request<T>(path, { ...opts, token: tokenStore.getAccess() });
    }
    if (err instanceof ApiError && err.status === 401) {
      tokenStore.clear();
      window.dispatchEvent(new Event("planit:logout"));
    }
    throw err;
  }
}

export const authApi = {
  forgotPassword: (email: string) => request<unknown>("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (reset_token: string, new_password: string) =>
    request<unknown>("/auth/reset-password", { method: "POST", body: { reset_token, new_password } }),
  login: (email: string, password: string) => request<unknown>("/auth/login", { method: "POST", body: { email, password } }),
  signup: (body: { email: string; password: string; first_name?: string; last_name?: string }) =>
    request<unknown>("/auth/signup", { method: "POST", body }),
  verifyEmail: (email: string, verification_code: string) =>
    request<unknown>("/auth/verify-email", { method: "POST", body: { email, verification_code } }),
  resendVerification: (email: string) => request<unknown>("/auth/resend-verification", { method: "POST", body: { email } }),
  me: async () => {
    const d = await authed<{ user?: User } & User>("/auth/me");
    return (d.user ?? d) as User;
  },
};

export type CreateItineraryBody = {
  name?: string;
  city_name: string;
  arrival_date: string;
  departure_date: string;
  arrival_time: string;
  departure_time: string;
  number_of_travelers: number;
  traveling_with_kids: "Yes" | "No";
  budget: string;
  dietary_restrictions: string | null;
  special_requests: string | null;
  email?: string;
  experience_types: number[];
};

export const itineraryApi = {
  list: async () => (await authed<{ itineraries: Itinerary[] }>("/itineraries")).itineraries ?? [],
  get: (id: number | string) => authed<Itinerary>(`/itineraries/${id}`),
  create: (body: CreateItineraryBody) => authed<Itinerary>("/itineraries", { method: "POST", body }),
  regenerate: (id: number | string) => authed<Itinerary>(`/itineraries/${id}/regenerate`, { method: "POST" }),
  addAttraction: (id: number | string, attraction_id: string) =>
    authed<{ updated_total_cost: number }>(`/itineraries/${id}/attractions`, { method: "POST", body: { attraction_id } }),
  removeAttraction: (id: number | string, venueId: string) =>
    authed<{ updated_total_cost: number }>(`/itineraries/${id}/attractions/${encodeURIComponent(venueId)}`, { method: "DELETE" }),
};

export type BookingCategory = "all" | "upcoming" | "pending" | "completed" | "cancelled" | "declined" | "past";

export const bookingApi = {
  pricePreview: (experience_id: string, travelers_count: number) =>
    authed<PricePreview>("/bookings/price-preview", { query: { experience_id, travelers_count } }),
  create: (
    body:
      | { experience_id: string; travelers_count: number; scheduled_date: string; scheduled_time: string }
      | { experience_id: string; itinerary_id: number },
  ) => authed<{ booking: Booking }>("/bookings", { method: "POST", body }).then((d) => d.booking),
  list: (category: BookingCategory = "all", page = 1, limit = 20) =>
    authed<{ bookings: Booking[]; pagination: Pagination }>("/bookings", { query: { category, page, limit } }),
  get: async (id: number | string) => {
    const d = await authed<{ booking?: Booking } & Booking>(`/bookings/${id}`);
    return (d.booking ?? d) as Booking;
  },
  paymentIntent: (id: number | string) => authed<PaymentIntentResponse>(`/bookings/${id}/payment-intent`, { method: "POST" }),
  abandonPayment: (id: number | string) => authed<unknown>(`/bookings/${id}/abandon-payment`, { method: "POST" }),
  retryPayment: (id: number | string) => authed<unknown>(`/bookings/${id}/retry-payment`, { method: "POST" }),
  cancel: (id: number | string) => authed<unknown>(`/bookings/${id}`, { method: "DELETE" }),
};

export function prepareDashboard(path: string) {
  if (!tokenStore.getAccess()) return;
  const ignore = () => {}; // The mounted page handles errors and retries failed reads.
  if (path === "/dashboard" || path === "/dashboard/itineraries") itineraryApi.list().catch(ignore);
  if (path === "/dashboard") bookingApi.list("all", 1, 100).catch(ignore);
  if (path === "/dashboard/bookings") bookingApi.list().catch(ignore);
  if (/^\/dashboard\/(bookings|itineraries)\/\d+$/.test(path)) {
    authed(path.slice("/dashboard".length), {}, true).catch(ignore);
  }
}
