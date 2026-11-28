import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getMe } from "@/lib/auth";
import {
  AUTH_TIMEOUT_MS,
  RefreshFailure,
  isUnauthorized,
  refreshSession,
} from "@/lib/auth-refresh";
import { useAuthStore } from "@/stores/auth-store";

const user = { id: "1", email: "a@b.co", name: "A", picture: null };

function hangingFetch() {
  return vi.fn(
    (_url: string, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () =>
          reject(new DOMException("aborted", "AbortError")),
        );
      }),
  );
}

describe("auth refresh timeouts", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useAuthStore.setState({ user });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("fails without a status when the refresh never responds", async () => {
    vi.stubGlobal("fetch", hangingFetch());
    const result = refreshSession().catch((error) => error);
    await vi.advanceTimersByTimeAsync(AUTH_TIMEOUT_MS);
    const error = await result;
    expect(error).toBeInstanceOf(RefreshFailure);
    expect(isUnauthorized(error)).toBe(false);
  });

  it("keeps the user after a timeout", async () => {
    vi.stubGlobal("fetch", hangingFetch());
    const result = refreshSession().catch(() => null);
    await vi.advanceTimersByTimeAsync(AUTH_TIMEOUT_MS);
    await result;
    expect(useAuthStore.getState().user).toEqual(user);
  });

  it("keeps the user after a network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))),
    );
    const error = await refreshSession().catch((caught) => caught);
    expect(isUnauthorized(error)).toBe(false);
    expect(useAuthStore.getState().user).toEqual(user);
  });

  it("clears the user on a 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 401 })),
    );
    const error = await refreshSession().catch((caught) => caught);
    expect(isUnauthorized(error)).toBe(true);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("keeps the user on a server error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 503 })),
    );
    const error = await refreshSession().catch((caught) => caught);
    expect(isUnauthorized(error)).toBe(false);
    expect(useAuthStore.getState().user).toEqual(user);
  });

  it("returns null from getMe when the request times out", async () => {
    vi.stubGlobal("fetch", hangingFetch());
    const result = getMe();
    await vi.advanceTimersByTimeAsync(AUTH_TIMEOUT_MS);
    await expect(result).resolves.toBeNull();
  });
});
