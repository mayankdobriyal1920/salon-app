/**
 * Typed API client for SalonApp public endpoints.
 * Base: EXPO_PUBLIC_API_BASE_URL (https://api.salonstudio.space/api/v1/public)
 * All responses are Cache-Control: no-store; all authenticated requests carry
 * Bearer customer JWT.
 */

const BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code: string | null;
  fieldErrors: Record<string, string> | null;

  constructor(message: string, status: number, code: string | null = null, fieldErrors: Record<string, string> | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function getToken(): Promise<string | null> {
  // SecureStore is imported lazily so this module works in tests/web without
  // the native module being present during static analysis.
  const { default: SecureStore } = await import("expo-secure-store");
  try {
    return await SecureStore.getItemAsync("customer_token");
  } catch {
    return null;
  }
}

type ApiFetchOptions = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: Record<string, unknown> | string | FormData | null;
};

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  const token = await getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: string | FormData | undefined = undefined;
  if (options.body !== undefined && options.body !== null) {
    if (options.body instanceof FormData) {
      delete headers["Content-Type"];
      body = options.body;
    } else if (typeof options.body === "string") {
      body = options.body;
    } else {
      body = JSON.stringify(options.body);
    }
  }

  const res = await fetch(url, {
    ...options,
    headers,
    body: body as BodyInit | null,
    cache: "no-store",
  });

  let data: any = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const err = data?.error || {};
    throw new ApiError(
      err.message || `Request failed (${res.status})`,
      res.status,
      err.code || null,
      err.fieldErrors || null
    );
  }

  return data as T;
}

export const publicApi = {
  get: <T>(path: string, headers?: Record<string, string>) =>
    apiFetch<T>(path, { method: "GET", headers }),
  post: <T>(path: string, body?: Record<string, unknown> | string | FormData | null, headers?: Record<string, string>) =>
    apiFetch<T>(path, { method: "POST", body, headers }),
  patch: <T>(path: string, body?: Record<string, unknown> | string | FormData | null, headers?: Record<string, string>) =>
    apiFetch<T>(path, { method: "PATCH", body, headers }),
  del: <T>(path: string, headers?: Record<string, string>) =>
    apiFetch<T>(path, { method: "DELETE", headers }),
};
