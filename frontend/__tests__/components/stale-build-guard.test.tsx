import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { StaleBuildGuard } from "@/components/auth/stale-build-guard";
import { withLocale } from "../i18n/with-locale";

const reload = vi.fn();

function rejectWithChunkError() {
  const event = new Event("unhandledrejection");
  Object.assign(event, {
    reason: Object.assign(new Error("Loading chunk 7 failed"), {
      name: "ChunkLoadError",
    }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
}

describe("StaleBuildGuard", () => {
  beforeEach(() => {
    sessionStorage.clear();
    reload.mockReset();
    vi.stubGlobal("location", { ...window.location, reload });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("reloads once on a chunk load error", () => {
    render(withLocale(<StaleBuildGuard />));
    rejectWithChunkError();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("never reloads twice and shows the way out", () => {
    render(withLocale(<StaleBuildGuard />));
    rejectWithChunkError();
    rejectWithChunkError();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Log in again" })).toBeTruthy();
  });

  it("reloads on a failed dynamic import message", () => {
    render(withLocale(<StaleBuildGuard />));
    const event = new Event("unhandledrejection");
    Object.assign(event, {
      reason: new TypeError("Failed to fetch dynamically imported module: x"),
    });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("ignores unrelated errors", () => {
    render(withLocale(<StaleBuildGuard />));
    const event = new Event("unhandledrejection");
    Object.assign(event, { reason: new Error("boom") });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(reload).not.toHaveBeenCalled();
  });
});
