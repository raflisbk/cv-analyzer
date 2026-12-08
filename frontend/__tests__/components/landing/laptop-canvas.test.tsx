import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intersectionObservers, stubNavBrowser } from "./nav-browser-stubs";

const loadThree = vi.hoisted(() => vi.fn());
const preloadThree = vi.hoisted(() => vi.fn());
const whenIdle = vi.hoisted(() => vi.fn());
const createLaptopRenderer = vi.hoisted(() => vi.fn());
vi.mock("@/lib/three-loader", () => ({
  loadThree,
  preloadThree,
  whenIdle,
}));
vi.mock("@/components/landing/sections/laptop/three/scene", () => ({
  createLaptopRenderer,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { I18nProvider } from "@/components/i18n/i18n-provider";
import LaptopCanvas from "@/components/landing/sections/laptop/three/laptop-canvas";
import { LAPTOP_PROGRESS_EVENT } from "@/components/landing/sections/laptop/three/progress-event";

const stub = {
  render: vi.fn(),
  resize: vi.fn(),
  stats: vi.fn(() => ({ geometries: 3, textures: 2 })),
  dispose: vi.fn(),
};

function mountSection() {
  return render(
    <I18nProvider initialLocale="en">
      <section>
        <div data-laptop-anchor />
        <LaptopCanvas />
      </section>
    </I18nProvider>,
  );
}

async function nearViewport() {
  await act(async () => {
    intersectionObservers.forEach((observer) =>
      observer.callback([{ isIntersecting: true }]),
    );
    await Promise.resolve();
  });
}

beforeEach(() => {
  stubNavBrowser();
  Object.values(stub).forEach((fn) => fn.mockClear());
  preloadThree.mockReset();
  whenIdle.mockReset();
  loadThree.mockReset().mockResolvedValue({});
  createLaptopRenderer.mockReset().mockReturnValue(stub);
});
afterEach(() => vi.unstubAllGlobals());

describe("laptop canvas lifecycle", () => {
  it("does not load three until the section is near the viewport", () => {
    mountSection();
    expect(loadThree).not.toHaveBeenCalled();
  });

  it("mounts a labelled canvas once three has loaded", async () => {
    const view = mountSection();
    await nearViewport();
    const canvas = view.container.querySelector("canvas");
    expect(canvas).toHaveAttribute("role", "img");
    expect(canvas).toHaveAttribute("aria-label", "Opening sample CV");
    expect(loadThree).toHaveBeenCalledOnce();
  });

  it("renders on demand from the progress event", async () => {
    const view = mountSection();
    await nearViewport();
    const panel = view.container.querySelector("section")!;
    panel.dispatchEvent(
      new CustomEvent(LAPTOP_PROGRESS_EVENT, { detail: { scene: 0.4 } }),
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(createLaptopRenderer).toHaveBeenCalledOnce();
  });

  it("disposes the renderer and removes the canvas on unmount", async () => {
    const view = mountSection();
    await nearViewport();
    view.unmount();
    expect(stub.dispose).toHaveBeenCalledOnce();
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("falls back to the poster when three fails to load", async () => {
    loadThree.mockRejectedValue(new Error("chunk"));
    const view = mountSection();
    await nearViewport();
    expect(view.container.querySelector("[data-laptop-poster]")).not.toBeNull();
    expect(view.container.querySelector("canvas")).toBeNull();
  });

  it("falls back to the poster when WebGL is unavailable", async () => {
    createLaptopRenderer.mockReturnValue(null);
    const view = mountSection();
    await nearViewport();
    expect(view.container.querySelector("[data-laptop-poster]")).not.toBeNull();
  });

  it("preloads three once the intro is complete, not while it plays", () => {
    document.body.insertAdjacentHTML(
      "beforeend",
      "<div data-landing-loader></div>",
    );
    mountSection();
    expect(preloadThree).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("landing-intro-complete"));
    expect(preloadThree).toHaveBeenCalledOnce();
    window.dispatchEvent(new Event("landing-intro-complete"));
    expect(preloadThree).toHaveBeenCalledOnce();
    document.querySelector("[data-landing-loader]")?.remove();
  });

  it("preloads three right away when the intro was already skipped", () => {
    mountSection();
    expect(preloadThree).toHaveBeenCalledOnce();
  });

  it("builds the scene on idle after the intro so it never builds mid-scroll", async () => {
    vi.useFakeTimers();
    whenIdle.mockImplementation((run: () => void) => run());
    mountSection();
    expect(loadThree).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    vi.useRealTimers();
    expect(loadThree).toHaveBeenCalledOnce();
    expect(createLaptopRenderer).toHaveBeenCalledOnce();
  });

  it("keeps building on proximity only for compact screens", () => {
    whenIdle.mockImplementation((run: () => void) => run());
    vi.stubGlobal("innerWidth", 390);
    mountSection();
    expect(whenIdle).not.toHaveBeenCalled();
    expect(loadThree).not.toHaveBeenCalled();
  });

  it("does not preload three under reduced motion", () => {
    stubNavBrowser(true);
    mountSection();
    expect(preloadThree).not.toHaveBeenCalled();
  });

  it("shows the poster without loading three under reduced motion", () => {
    stubNavBrowser(true);
    const view = mountSection();
    expect(view.container.querySelector("[data-laptop-poster]")).not.toBeNull();
    expect(loadThree).not.toHaveBeenCalled();
  });
});
