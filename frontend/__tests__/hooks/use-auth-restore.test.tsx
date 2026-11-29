import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import RestorePage from "@/app/session/restore/page";
import { RefreshFailure } from "@/lib/auth-refresh";
import { withLocale } from "../i18n/with-locale";

const { refresh, replace, router, query } = vi.hoisted(() => {
  const replace = vi.fn();
  return {
    refresh: vi.fn(),
    replace,
    router: { replace },
    query: { value: "next=/app" },
  };
});
vi.mock("@/lib/auth-refresh", async (importActual) => ({
  ...(await importActual<typeof import("@/lib/auth-refresh")>()),
  refreshSession: refresh,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(query.value),
}));

const hardReplace = vi.fn();
const LOGIN = "/?login=required&next=%2Fapp";
const never = () => new Promise<never>(() => {});

describe("restore page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    refresh.mockReset();
    replace.mockReset();
    hardReplace.mockReset();
    query.value = "next=/app";
    vi.stubGlobal("location", { ...window.location, replace: hardReplace });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("goes to login right away on a 401", async () => {
    refresh.mockRejectedValue(new RefreshFailure("expired", 401));
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(replace).toHaveBeenCalledWith(LOGIN);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("retries once after a network failure then goes to login", async () => {
    refresh.mockRejectedValue(new RefreshFailure("timeout"));
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(replace).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(replace).toHaveBeenCalledWith(LOGIN);
  });

  it("restores the route when the retry succeeds", async () => {
    refresh
      .mockRejectedValueOnce(new RefreshFailure("timeout"))
      .mockResolvedValueOnce({ id: "1" });
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(hardReplace).toHaveBeenCalledWith("/app");
    expect(replace).not.toHaveBeenCalled();
  });

  it("leaves with a hard navigation after a successful refresh", async () => {
    refresh.mockResolvedValue({ id: "1" });
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(hardReplace).toHaveBeenCalledTimes(1);
    expect(hardReplace).toHaveBeenCalledWith("/app");
    expect(replace).not.toHaveBeenCalled();
  });

  it("sends a restore loop target to login without refreshing", async () => {
    query.value = "next=/session/restore?next=/app";
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace.mock.calls[0][0]).toContain("login=required");
    expect(refresh).not.toHaveBeenCalled();
    expect(hardReplace).not.toHaveBeenCalled();
  });

  it.each(["/\\evil.example", "/\\/evil.example", "/%09/evil.example"])(
    "never hard-navigates off origin for %s",
    async (target) => {
      query.value = `next=${encodeURIComponent(target)}`;
      refresh.mockResolvedValue({ id: "1" });
      render(withLocale(<RestorePage />));
      await act(() => vi.advanceTimersByTimeAsync(0));
      const [destination] = hardReplace.mock.calls[0] ?? [];
      expect(destination === undefined || destination.startsWith("/")).toBe(
        true,
      );
      expect(destination).not.toMatch(/^\/[\\/]/);
    },
  );

  it("never shows the slow state once the refresh succeeded", async () => {
    refresh.mockResolvedValue({ id: "1" });
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(10000));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the controls after 6 seconds and not before", async () => {
    refresh.mockImplementation(never);
    render(withLocale(<RestorePage />));
    await act(() => vi.advanceTimersByTimeAsync(5999));
    expect(screen.queryByRole("button")).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Log in again" }));
    expect(replace).toHaveBeenCalledWith(LOGIN);
  });

  it("localises the controls and starts a new attempt on retry", async () => {
    refresh.mockImplementation(never);
    render(withLocale(<RestorePage />, "id"));
    await act(() => vi.advanceTimersByTimeAsync(6000));
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("heading").textContent).toContain("Memulihkan");
  });
});
