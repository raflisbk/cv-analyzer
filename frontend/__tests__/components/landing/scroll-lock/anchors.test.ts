import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountScrollLock } from "@/components/landing/scroll-lock/mount";
import { harness, installPage, scrollTrigger } from "./page-harness";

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

function link(href: string) {
  document.body.innerHTML = `<a id="link" href="${href}">go</a>`;
  return document.getElementById("link") as HTMLAnchorElement;
}

function click(anchor: HTMLAnchorElement, init: MouseEventInit = {}) {
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    button: 0,
    ...init,
  });
  anchor.dispatchEvent(event);
  return event.defaultPrevented;
}

async function mountAt(hash = "") {
  installPage(0);
  window.history.replaceState(null, "", `/${hash}`);
  release = await mountScrollLock();
}

beforeEach(() => scrollTrigger.addEventListener.mockClear());

afterEach(() => {
  release();
  vi.restoreAllMocks();
});

describe("anchor navigation", () => {
  it("routes a section anchor through the mover", async () => {
    await mountAt();
    expect(click(link("#report"))).toBe(true);
    expect(harness.y).toBe(1800);
    expect(window.location.hash).toBe("#report");
  });

  it("lands a tall section anchor on its top", async () => {
    await mountAt();
    click(link("#features"));
    expect(harness.y).toBe(2700);
  });

  it("leaves unknown hashes to the browser", async () => {
    await mountAt();
    expect(click(link("#elsewhere"))).toBe(false);
  });

  it("leaves modified clicks to the browser", async () => {
    await mountAt();
    expect(click(link("#report"), { ctrlKey: true })).toBe(false);
  });

  it("leaves anchors to the browser under prefers-reduced-motion", async () => {
    await mountAt();
    harness.media.reduced = true;
    expect(click(link("#report"))).toBe(false);
  });

  it("follows the back button through the hash", async () => {
    await mountAt();
    window.history.replaceState(null, "", "/#faq");
    harness.blocks = [
      ...harness.blocks,
      { id: "faq", top: 15_000, bottom: 15_900, scrolls: true },
    ];
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(harness.y).toBe(14_100);
  });
});

describe("hash on load", () => {
  it("lands on the section named by the hash", async () => {
    await mountAt("#report");
    expect(harness.y).toBe(1800);
  });

  it("keeps re-aligning while pinned layout refreshes", async () => {
    await mountAt("#how");
    expect(scrollTrigger.addEventListener).toHaveBeenCalledWith(
      "refresh",
      expect.any(Function),
    );
  });
});
