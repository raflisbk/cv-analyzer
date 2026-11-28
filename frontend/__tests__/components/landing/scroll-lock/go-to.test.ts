import { afterEach, describe, expect, it, vi } from "vitest";
import { goTo } from "@/components/landing/scroll-lock/go-to";
import { mountScrollLock } from "@/components/landing/scroll-lock/mount";
import {
  advance,
  harness,
  installPage,
  scrollTrigger,
  wheel,
} from "./page-harness";

vi.mock("@/lib/gsap-loader", async () => {
  const h = await import("./page-harness");
  return {
    loadGsap: async () => ({
      gsap: h.fakeGsap(),
      ScrollTrigger: h.scrollTrigger,
    }),
  };
});
vi.mock(
  "@/components/landing/scroll-lock/sections",
  async () => (await import("./page-harness")).sectionsMock,
);

let release = () => {};

async function mountLock() {
  installPage(0);
  window.history.replaceState(null, "", "/");
  scrollTrigger.addEventListener.mockClear();
  release = await mountScrollLock();
}

afterEach(() => {
  release();
  release = () => {};
  vi.restoreAllMocks();
});

describe("goTo through the lock mover", () => {
  it("lands a section on its top and reports that the lock moved", async () => {
    await mountLock();
    expect(goTo("report")).toBe(true);
    expect(harness.y).toBe(1800);
  });

  it("lands a tall pinned section on its top", async () => {
    await mountLock();
    goTo("features");
    expect(harness.y).toBe(2700);
  });

  it("swallows wheel input while the glide is running", async () => {
    await mountLock();
    goTo("how", { seconds: 2 });
    const yBefore = harness.y;
    expect(wheel(100)).toBe(true);
    expect(harness.y).toBe(yBefore);
  });

  it("accepts wheel input again once the glide has settled", async () => {
    await mountLock();
    goTo("report");
    advance(5000);
    expect(wheel(100)).toBe(true);
    expect(harness.y).toBeGreaterThan(1800);
  });

  it("returns false for an unknown section and leaves scrolling alone", async () => {
    await mountLock();
    expect(goTo("nowhere")).toBe(false);
    expect(harness.y).toBe(0);
  });

  it("returns false under prefers-reduced-motion so the caller scrolls natively", async () => {
    await mountLock();
    harness.media.reduced = true;
    expect(goTo("report")).toBe(false);
    expect(harness.y).toBe(0);
  });

  it("returns false on a coarse pointer", async () => {
    await mountLock();
    harness.media.coarse = true;
    expect(goTo("report")).toBe(false);
  });

  it("returns false while the intro loader is still on screen", async () => {
    await mountLock();
    document.body.innerHTML = "<div data-landing-loader></div>";
    expect(goTo("report")).toBe(false);
  });

  it("returns false once the lock is released", async () => {
    await mountLock();
    release();
    release = () => {};
    expect(goTo("report")).toBe(false);
  });
});
