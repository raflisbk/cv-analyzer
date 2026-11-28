import type { AuthUser } from "@/stores/auth-store";
import { useAuthStore } from "@/stores/auth-store";

export const AUTH_TIMEOUT_MS = 8000;

export class RefreshFailure extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof RefreshFailure && error.status === 401;
}

export async function fetchWithTimeout<T>(
  input: string,
  init: RequestInit,
  read: (response: Response) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
  try {
    return await read(
      await fetch(input, { ...init, signal: controller.signal }),
    );
  } finally {
    clearTimeout(timer);
  }
}

let inFlight: Promise<AuthUser> | null = null;
let refreshVersion = 0;

export function currentRefreshVersion(): number {
  return refreshVersion;
}

function redirectToLogin() {
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname === "/session/restore") {
    return;
  }
  const next = window.location.pathname + window.location.search;
  const params = new URLSearchParams({ login: "required", next });
  window.location.assign(`/?${params}`);
}

async function readRefresh(response: Response): Promise<AuthUser> {
  if (!response.ok) {
    if (response.status === 401) {
      useAuthStore.getState().setUser(null);
      redirectToLogin();
    }
    throw new RefreshFailure("Session refresh failed.", response.status);
  }
  return (await response.json()) as AuthUser;
}

async function requestRefresh(): Promise<AuthUser> {
  let user: AuthUser;
  try {
    user = await fetchWithTimeout(
      "/api/v1/auth/refresh",
      { method: "POST", credentials: "include" },
      readRefresh,
    );
  } catch (error) {
    if (error instanceof RefreshFailure) {
      throw error;
    }
    throw new RefreshFailure("Session refresh did not complete.");
  }
  useAuthStore.getState().setUser(user);
  refreshVersion += 1;
  return user;
}

export function refreshSession(): Promise<AuthUser> {
  if (!inFlight) {
    inFlight = requestRefresh().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}
