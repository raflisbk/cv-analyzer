import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { collectBlocks } from "@/components/landing/scroll-lock/sections";

type Frame = { id: string; top: number; height: number; spacer?: number };

function mountPage(frames: Frame[]) {
  document.body.innerHTML = "";
  frames.forEach(({ id, top, height, spacer }) => {
    const section = document.createElement("section");
    section.id = id;
    let outer: HTMLElement = section;
    if (spacer !== undefined) {
      outer = document.createElement("div");
      outer.className = "pin-spacer";
      outer.appendChild(section);
    }
    document.body.appendChild(outer);
    const rect = (y: number, h: number) =>
      ({ top: y, bottom: y + h, height: h }) as DOMRect;
    section.getBoundingClientRect = () => rect(top, height);
    outer.getBoundingClientRect = () => rect(top, spacer ?? height);
  });
}

beforeEach(() => {
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    value: 900,
  });
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
});
afterEach(() => vi.restoreAllMocks());

describe("collectBlocks", () => {
  it("measures pin spacers instead of the pinned section", () => {
    mountPage([{ id: "hero", top: 100, height: 900, spacer: 1700 }]);
    expect(collectBlocks()[0]).toMatchObject({ top: 0, bottom: 1800 });
  });

  it("flags a short entrance pin as a section that does not scroll inside", () => {
    mountPage([{ id: "products", top: 0, height: 900, spacer: 1900 }]);
    expect(collectBlocks()[0].scrolls).toBe(false);
  });

  it("flags a long storytelling pin as a section that scrolls inside", () => {
    mountPage([{ id: "features", top: 0, height: 900, spacer: 11_700 }]);
    expect(collectBlocks()[0].scrolls).toBe(true);
  });

  it("flags an unpinned section as scrolling inside", () => {
    mountPage([{ id: "inside", top: 0, height: 1800 }]);
    expect(collectBlocks()[0].scrolls).toBe(true);
  });

  it("clamps a block that overlaps the next one", () => {
    mountPage([
      { id: "features", top: 0, height: 900, spacer: 11_700 },
      { id: "how", top: 10_800, height: 900 },
    ]);
    expect(collectBlocks()[0].bottom).toBe(10_800);
  });

  it("skips sections missing from the page", () => {
    mountPage([{ id: "faq", top: 500, height: 600 }]);
    expect(collectBlocks().map((block) => block.id)).toEqual(["faq"]);
  });

  it("pins the first block to the page top", () => {
    mountPage([
      { id: "hero", top: 136, height: 900 },
      { id: "products", top: 1100, height: 900 },
    ]);
    expect(collectBlocks()[0].top).toBe(0);
  });
});
