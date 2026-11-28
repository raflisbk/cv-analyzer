import { afterEach, describe, expect, it, vi } from "vitest";
import { mountScrollLock } from "@/components/landing/scroll-lock/mount";
import { advance, harness, installPage, press } from "./page-harness";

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

async function mountAt(y: number) {
  installPage(y);
  release = await mountScrollLock();
}

afterEach(() => {
  release();
  vi.restoreAllMocks();
});

describe("keyboard", () => {
  it.each(["PageDown", " ", "ArrowDown"])(
    "%s moves one section down",
    async (key) => {
      await mountAt(900);
      expect(press(key)).toBe(true);
      expect(harness.y).toBe(1800);
    },
  );

  it.each([
    ["PageUp", {}],
    [" ", { shiftKey: true }],
    ["ArrowUp", {}],
  ])("%s moves one section up", async (key, init) => {
    await mountAt(900);
    press(key, init);
    expect(harness.y).toBe(0);
  });

  it("steps by most of a viewport inside a tall section", async () => {
    await mountAt(5000);
    press("PageDown");
    expect(harness.y).toBe(5000 + 900 * 0.875);
  });

  it("never overshoots the bottom edge of a tall section", async () => {
    await mountAt(12_400);
    press("PageDown");
    expect(harness.y).toBe(12_600);
  });

  it("ignores key repeat so a held key cannot skip sections", async () => {
    await mountAt(900);
    press("PageDown");
    advance(1000);
    press("PageDown", { repeat: true });
    expect(harness.y).toBe(1800);
  });

  it("leaves typing in a text field alone", async () => {
    await mountAt(900);
    document.body.innerHTML = "<textarea id='box'></textarea>";
    const box = document.getElementById("box") as HTMLTextAreaElement;
    box.focus();
    expect(press(" ")).toBe(false);
    expect(harness.y).toBe(900);
  });

  it("leaves Space to a focused button", async () => {
    await mountAt(900);
    document.body.innerHTML = "<button id='go'>go</button>";
    (document.getElementById("go") as HTMLButtonElement).focus();
    expect(press(" ")).toBe(false);
  });

  it("does nothing under prefers-reduced-motion", async () => {
    await mountAt(900);
    harness.media.reduced = true;
    expect(press("PageDown")).toBe(false);
  });
});
