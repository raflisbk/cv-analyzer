import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  idleClock,
  MAX_WAIT_MS,
  QUIET_MS,
} from "@/components/landing/sections/laptop/three/idle-clock";

describe("idleClock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (run: () => void) =>
      setTimeout(run, 16),
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("runs a slice once the page has been quiet", () => {
    const run = vi.fn();
    vi.advanceTimersByTime(QUIET_MS * 2);
    idleClock.schedule(run);
    vi.advanceTimersByTime(20);
    expect(run).toHaveBeenCalledOnce();
  });

  it("holds the slice while the user keeps scrolling", () => {
    const run = vi.fn();
    vi.advanceTimersByTime(QUIET_MS * 2);
    idleClock.schedule(run);
    window.dispatchEvent(new Event("wheel"));
    vi.advanceTimersByTime(QUIET_MS - 50);
    expect(run).not.toHaveBeenCalled();
  });

  it("gives up waiting after the max delay so the scene still builds", () => {
    const run = vi.fn();
    idleClock.schedule(run);
    const keepScrolling = setInterval(
      () => window.dispatchEvent(new Event("wheel")),
      50,
    );
    vi.advanceTimersByTime(MAX_WAIT_MS + 300);
    clearInterval(keepScrolling);
    expect(run).toHaveBeenCalledOnce();
  });
});
