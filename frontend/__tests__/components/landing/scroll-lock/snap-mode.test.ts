import { afterEach, describe, expect, it, vi } from "vitest";
import { goTo } from "@/components/landing/scroll-lock/go-to";
import { mountScrollLock } from "@/components/landing/scroll-lock/mount";
import {
  harness,
  installPage,
  press,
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

async function mountSnap(hash = "", body = "") {
  installPage(0);
  scrollTrigger.addEventListener.mockClear();
  document.body.innerHTML = body;
  window.localStorage.removeItem("landing-snap");
  window.history.replaceState(null, "", `/${hash}`);
  release = await mountScrollLock();
}

function lastScroll() {
  return vi.mocked(window.scrollTo).mock.lastCall?.[0];
}

function markers() {
  return Array.from(
    document.querySelectorAll<HTMLElement>("[data-landing-snap-layer] > div"),
  ).map((marker) => [
    marker.style.top,
    marker.style.height,
    marker.dataset.snapEdge,
  ]);
}

function refreshScrollTrigger() {
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) => {
    frame(0);
    return 0;
  });
  scrollTrigger.addEventListener.mock.calls
    .filter(([type]) => type === "refresh")
    .forEach(([, listener]) => (listener as () => void)());
}

function travelInterruptedAt(y: number) {
  harness.y = y;
  vi.mocked(window.scrollTo).mockClear();
}

afterEach(() => {
  release();
  release = () => {};
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("native snap mode", () => {
  it("leaves wheel and keys to the browser", async () => {
    await mountSnap();
    expect(wheel(100)).toBe(false);
    expect(press("PageDown")).toBe(false);
    expect(press(" ")).toBe(false);
    expect(harness.y).toBe(0);
  });

  it("mounts the old lock instead when the visitor opted out", async () => {
    await mountSnap();
    release();
    window.localStorage.setItem("landing-snap", "off");
    release = await mountScrollLock();
    expect(document.documentElement.hasAttribute("data-landing-snap")).toBe(
      false,
    );
    expect(markers()).toEqual([]);
    expect(wheel(100)).toBe(true);
  });

  it("turns on document snapping once the intro is done", async () => {
    await mountSnap();
    expect(document.documentElement.getAttribute("data-landing-snap")).toBe(
      "css",
    );
  });

  it("keeps snapping off while the intro is still playing", async () => {
    await mountSnap("", "<div data-landing-loader></div>");
    const html = document.documentElement;
    expect(html.hasAttribute("data-landing-snap")).toBe(false);
    document.querySelector<HTMLElement>("[data-landing-loader]")!.remove();
    window.dispatchEvent(new Event("landing-intro-complete"));
    expect(html.getAttribute("data-landing-snap")).toBe("css");
  });

  it("marks one start point per screen and spans tall blocks", async () => {
    await mountSnap();
    expect(markers()).toEqual([
      ["0px", "1px", "start"],
      ["900px", "1px", "start"],
      ["1800px", "1px", "start"],
      ["2700px", "10800px", "start"],
      ["13499px", "1px", "end"],
      ["13500px", "1px", "start"],
      ["14400px", "1px", "start"],
    ]);
  });

  it("removes the snap attribute and markers on release", async () => {
    await mountSnap();
    release();
    release = () => {};
    expect(document.documentElement.hasAttribute("data-landing-snap")).toBe(
      false,
    );
    expect(markers()).toEqual([]);
  });
});

describe("goTo in native snap mode", () => {
  it("smooth-scrolls natively to the section top", async () => {
    await mountSnap();
    expect(goTo("report")).toBe(true);
    expect(lastScroll()).toEqual({ top: 1800, behavior: "smooth" });
  });

  it("jumps instantly when asked", async () => {
    await mountSnap();
    expect(goTo("features", { instant: true })).toBe(true);
    expect(lastScroll()).toEqual({ top: 2700, behavior: "instant" });
  });

  it("clamps the footer to the bottom of the page", async () => {
    await mountSnap();
    goTo("footer");
    expect(lastScroll()).toEqual({ top: 14100, behavior: "smooth" });
  });

  it("returns false for an unknown section", async () => {
    await mountSnap();
    expect(goTo("nowhere")).toBe(false);
  });

  it("returns false under prefers-reduced-motion so the caller jumps", async () => {
    await mountSnap();
    harness.media.reduced = true;
    expect(goTo("report")).toBe(false);
  });

  it("returns false while the intro loader is still on screen", async () => {
    await mountSnap();
    document.body.innerHTML = "<div data-landing-loader></div>";
    expect(goTo("report")).toBe(false);
  });

  it("aligns an initial hash instantly", async () => {
    await mountSnap("#how");
    expect(lastScroll()).toEqual({ top: 13500, behavior: "instant" });
  });
});

describe("native smooth travel across ScrollTrigger refreshes", () => {
  it("resumes the travel when a refresh interrupts it", async () => {
    await mountSnap();
    goTo("how");
    travelInterruptedAt(7000);
    refreshScrollTrigger();
    expect(lastScroll()).toEqual({ top: 13500, behavior: "smooth" });
  });

  it("stops resuming once the travel reached its section", async () => {
    await mountSnap();
    goTo("how");
    window.dispatchEvent(new Event("scroll"));
    travelInterruptedAt(13500);
    refreshScrollTrigger();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("lets the user take over with the wheel", async () => {
    await mountSnap();
    goTo("how");
    wheel(-100);
    travelInterruptedAt(7000);
    refreshScrollTrigger();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("never resumes an instant jump", async () => {
    await mountSnap();
    goTo("how", { instant: true });
    travelInterruptedAt(7000);
    refreshScrollTrigger();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
