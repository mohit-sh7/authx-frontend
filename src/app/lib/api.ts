// src/app/lib/api.ts

export const API_BASE =
  (import.meta as any).env?.VITE_API_URL || "http://localhost:3000";

const TOKEN_KEY = "authx:access-token";

export function getAccessToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

async function refreshPlatformToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/v1/platform/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data?.accessToken === "string") {
      setAccessToken(data.accessToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers, ...rest } = options;
  const token = skipAuth ? null : getAccessToken();

  const doFetch = (bearer: string | null) =>
    fetch(`${API_BASE}${path}`, {
      ...rest,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        ...(headers || {}),
      },
    });

  let res = await doFetch(token);

  if (res.status === 401 && !skipAuth) {
    const refreshed = await refreshPlatformToken();
    if (refreshed) {
      res = await doFetch(refreshed);
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const code =
      typeof body?.error === "string"
        ? body.error
        : body?.error?.code || `HTTP_${res.status}`;
    throw new ApiError(res.status, code);
  }

  return body as T;
}

export interface ProjectSummary {
  id: string;
  name: string;
  publicKey: string;
  allowedOrigins: string[];
  createdAt: string;
  environment: string;
}

export interface ProjectPublicConfig {
  id?: string;
  name: string;
  allowedOrigins: string[];
  providers: {
    password: boolean;
    magicLink: boolean;
    passkeys: boolean;
    google: { enabled: boolean; clientId?: string };
    github: { enabled: boolean; clientId?: string };
  };
  mfa: {
    totp: boolean;
    emailOtp: boolean;
    required: boolean;
  };
  ui: {
    theme: "light" | "dark" | "system";
    layout: "card" | "split" | "minimal";
    primaryColor: string;
    backgroundColor?: string;
    borderRadius: string;
    logoUrl?: string | null;
    appName?: string;
    termsUrl?: string | null;
    privacyUrl?: string | null;
  };
}
