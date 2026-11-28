import { describe, expect, it } from "vitest";
import { planScroll } from "@/components/landing/scroll-lock/plan";
import { BLOCKS, VIEWPORT } from "./page-harness";

const viewport = { height: VIEWPORT, maxScroll: 14_100 };
const plan = (y: number, direction: 1 | -1) =>
  planScroll(BLOCKS, y, viewport, direction);

describe("planScroll", () => {
  it("treats a pinned entrance taller than the viewport as one section", () => {
    const pinned = [
      { id: "a", top: 0, bottom: 1700, scrolls: false },
      { id: "b", top: 1700, bottom: 3400, scrolls: false },
    ];
    const plan = planScroll(pinned, 0, { height: 900, maxScroll: 2500 }, 1);
    expect(plan).toMatchObject({ kind: "move", to: 1700 });
  });

  it("moves a short section to the next section top", () => {
    expect(plan(900, 1)).toMatchObject({ kind: "move", to: 1800 });
  });

  it("moves a short section up to the previous section top", () => {
    expect(plan(1800, -1)).toMatchObject({ kind: "move", to: 900 });
  });

  it("snaps back to the section top when scrolling up from a partial offset", () => {
    expect(plan(1000, -1)).toMatchObject({ kind: "move", to: 900 });
  });

  it("passes through a tall section until its bottom edge", () => {
    expect(plan(2700, 1)).toEqual({ kind: "inside", limit: 12_600 });
    expect(plan(5000, -1)).toEqual({ kind: "inside", limit: 2700 });
  });

  it("leaves a tall section only from its bottom edge", () => {
    expect(plan(12_600, 1)).toMatchObject({ kind: "move", to: 13_500 });
  });

  it("lands on the bottom edge of a tall section when moving up into it", () => {
    expect(plan(13_500, -1)).toMatchObject({ kind: "move", to: 12_600 });
  });

  it("leaves a tall section upward only from its top edge", () => {
    expect(plan(2700, -1)).toMatchObject({ kind: "move", to: 1800 });
  });

  it("stops at the first and last section", () => {
    expect(plan(0, -1)).toEqual({ kind: "none" });
    expect(plan(14_100, 1)).toEqual({ kind: "none" });
  });

  it("clamps a short last section to the maximum scroll", () => {
    expect(plan(13_500, 1)).toMatchObject({ kind: "move", to: 14_100 });
  });
});
