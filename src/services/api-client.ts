// Lightweight, fetch-based API client. Backend-agnostic — every service
// goes through this single boundary so swapping in a real API URL or
// auth token mechanism is a one-line change.

import type { ApiError, Result } from "@/types";

const BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) || "";

export class ApiClientError extends Error {
  code: string;
  status: number;
  details?: Record<string, unknown>;
  constructor(err: ApiError, status = 0) {
    super(err.message);
    this.code = err.code;
    this.status = status;
    this.details = err.details;
  }
}

export type QueryValue = string | number | boolean | null | undefined;
export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, QueryValue> | { [k: string]: QueryValue };
  authToken?: string | null;
}

function buildUrl(path: string, query?: RequestOptions["query"]) {
  const base = BASE_URL || "";
  const url = new URL(path.startsWith("http") ? path : `${base}${path}`, base || "http://camet.local");
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null) continue;
      url.searchParams.set(k, String(v));
    }
  }
  return base ? url.toString() : `${url.pathname}${url.search}`;
}

export async function apiRequest<T>(
  path: string,
  opts: RequestOptions = {},
): Promise<Result<T>> {
  // Until a backend is wired, return a stable "not implemented" envelope.
  // This lets every screen render real loading/empty/error states without
  // pretending data exists.
  if (!BASE_URL) {
    return {
      data: null,
      error: {
        code: "BACKEND_NOT_CONFIGURED",
        message: "API base URL is not configured yet.",
      },
    };
  }

  const { body, query, authToken, headers, ...rest } = opts;
  try {
    const res = await fetch(buildUrl(path, query), {
      ...rest,
      headers: {
        "content-type": "application/json",
        ...(authToken ? { authorization: `Bearer ${authToken}` } : {}),
        ...(headers as Record<string, string> | undefined),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as ApiError | null;
      return {
        data: null,
        error: payload ?? { code: `HTTP_${res.status}`, message: res.statusText },
      };
    }
    const data = (await res.json()) as T;
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Network request failed.",
      },
    };
  }
}

// Helpers used by service modules.
export const api = {
  get: <T>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "POST", body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "DELETE" }),
};

export function emptyPage<T>(): { items: T[]; page: number; pageSize: number; total: number; hasMore: boolean } {
  return { items: [], page: 1, pageSize: 20, total: 0, hasMore: false };
}
