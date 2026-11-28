import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import RestorePage from "@/app/session/restore/page";
import { RefreshFailure } from "@/lib/auth-refresh";
import { withLocale } from "../i18n/with-locale";

const { refresh, replace, router } = vi.hoisted(() => {
  const replace = vi.fn();
  return { refresh: vi.fn(), replace, router: { replace } };
});
vi.mock("@/lib/auth-refresh", async (importActual) => ({
  ...(await importActual<typeof import("@/lib/auth-refresh")>()),
  refreshSession: refresh,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams("next=/app"),
}));

const LOGIN = "/?login=required&next=%2Fapp";
const never = () => new Promise<never>(() => {});

describe("restore page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    refresh.mockReset();
    replace.mockReset();
  });
  afterEach(() => vi.useRealTimers());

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
    expect(replace).toHaveBeenCalledWith("/app");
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
