import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountScrollLock } from "@/components/landing/scroll-lock/mount";
import { advance, harness, installPage, wheel } from "./page-harness";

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

describe("wheel gestures", () => {
  beforeEach(() => mountAt(900));

  it("moves exactly one section for one deliberate wheel notch", () => {
    expect(wheel(100)).toBe(true);
    expect(harness.y).toBe(1800);
  });

  it("holds the section when the notch is below the threshold", () => {
    expect(wheel(30)).toBe(true);
    expect(harness.y).toBe(900);
  });

  it("ignores a trackpad flick that continues after the move", () => {
    wheel(100);
    for (let tick = 0; tick < 20; tick++) {
      advance(50);
      wheel(90);
    }
    expect(harness.y).toBe(1800);
  });

  it("accepts the next gesture once the cooldown has passed", () => {
    wheel(100);
    advance(1400);
    wheel(100);
    expect(harness.y).toBe(2700);
  });

  it("keeps ignoring a wheel stream that outlasts the cooldown", () => {
    wheel(100);
    for (let tick = 0; tick < 30; tick++) {
      advance(80);
      wheel(90);
    }
    expect(harness.y).toBe(1800);
  });

  it("corrects the landing when the layout shifted during the move", () => {
    wheel(100);
    harness.blocks = harness.blocks.map((block) =>
      block.id === "report"
        ? { ...block, top: block.top - 7, bottom: block.bottom - 7 }
        : block,
    );
    advance(800);
    expect(harness.y).toBe(1793);
  });

  it("moves up one section for an upward notch", () => {
    wheel(-100);
    expect(harness.y).toBe(0);
  });

  it("leaves pinch zoom wheel events alone", () => {
    const event = new WheelEvent("wheel", {
      deltaY: 100,
      ctrlKey: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe("tall sections", () => {
  beforeEach(() => mountAt(5000));

  it("lets the wheel scroll natively inside the section", () => {
    expect(wheel(100)).toBe(false);
    expect(harness.y).toBe(5000);
  });

  it("stops exactly at the bottom edge instead of overshooting", () => {
    harness.y = 12_550;
    expect(wheel(100)).toBe(true);
    expect(harness.y).toBe(12_600);
  });

  it("does not carry the same flick into the next section", () => {
    harness.y = 12_550;
    wheel(100);
    advance(100);
    wheel(100);
    expect(harness.y).toBe(12_600);
  });

  it("leaves the tall section with a fresh gesture at its edge", () => {
    harness.y = 12_550;
    wheel(100);
    advance(1000);
    wheel(100);
    expect(harness.y).toBe(13_500);
  });
});

describe("when the lock must stay out of the way", () => {
  beforeEach(() => mountAt(900));

  it("does nothing under prefers-reduced-motion", () => {
    harness.media.reduced = true;
    expect(wheel(100)).toBe(false);
    expect(harness.y).toBe(900);
  });

  it("does nothing on coarse-pointer touch devices", () => {
    harness.media.coarse = true;
    expect(wheel(100)).toBe(false);
  });

  it("does nothing while the intro loader runs", () => {
    document.body.innerHTML = "<div data-landing-loader></div>";
    expect(wheel(100)).toBe(false);
  });

  it("does nothing while a modal locks body scroll", () => {
    document.body.setAttribute("data-scroll-locked", "1");
    expect(wheel(100)).toBe(false);
  });

  it("lets a dialog scroll by itself", () => {
    document.body.innerHTML = "<div role='dialog'><p id='inner'></p></div>";
    const inner = document.getElementById("inner")!;
    expect(wheel(100, inner)).toBe(false);
  });
});
