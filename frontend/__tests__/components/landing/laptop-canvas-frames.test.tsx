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
const PRELOAD = 0;
const VISIBILITY = 1;

async function mountSection() {
  const view = render(
    <I18nProvider initialLocale="en">
      <section>
        <div data-laptop-anchor />
        <LaptopCanvas />
      </section>
    </I18nProvider>,
  );
  await setIntersecting(PRELOAD, true);
  return view.container.querySelector("section")!;
}

async function setIntersecting(index: number, isIntersecting: boolean) {
  await act(async () => {
    intersectionObservers[index].callback([{ isIntersecting }]);
    await Promise.resolve();
  });
}

async function scrollTo(panel: HTMLElement, scene: number) {
  await act(async () => {
    panel.dispatchEvent(
      new CustomEvent(LAPTOP_PROGRESS_EVENT, { detail: { scene } }),
    );
    await Promise.resolve();
  });
}

function captureResizeObserver() {
  const observer = { callback: () => {} };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        observer.callback = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  return () => observer.callback();
}

function stubElementSizes() {
  const sizes = {
    host: { width: 400, height: 300 },
    canvas: { width: 400, height: 300 },
  };
  const sizeOf = (element: HTMLElement) =>
    element instanceof HTMLCanvasElement ? sizes.canvas : sizes.host;
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
    function (this: HTMLElement) {
      return sizeOf(this).width;
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(
    function (this: HTMLElement) {
      return sizeOf(this).height;
    },
  );
  return sizes;
}

beforeEach(() => {
  stubNavBrowser();
  Object.values(stub).forEach((fn) => fn.mockClear());
  loadThree.mockReset().mockResolvedValue({});
  createLaptopRenderer.mockReset().mockReturnValue(stub);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 400,
    height: 300,
  } as DOMRect);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("laptop frame scheduling", () => {
  it("does not render while the panel is out of view", async () => {
    const panel = await mountSection();
    await scrollTo(panel, 0.4);
    expect(stub.render).not.toHaveBeenCalled();
  });

  it("renders once the panel is in view", async () => {
    const panel = await mountSection();
    await setIntersecting(VISIBILITY, true);
    stub.render.mockClear();
    await scrollTo(panel, 0.4);
    expect(stub.render).toHaveBeenCalledWith(0.4, expect.anything());
  });

  it("stops rendering again when the panel leaves the view", async () => {
    const panel = await mountSection();
    await setIntersecting(VISIBILITY, true);
    await setIntersecting(VISIBILITY, false);
    stub.render.mockClear();
    await scrollTo(panel, 0.6);
    expect(stub.render).not.toHaveBeenCalled();
  });

  it("skips a frame identical to the last one drawn", async () => {
    const panel = await mountSection();
    await setIntersecting(VISIBILITY, true);
    await scrollTo(panel, 0.4);
    stub.render.mockClear();
    await scrollTo(panel, 0.4);
    expect(stub.render).not.toHaveBeenCalled();
  });

  it("draws again when the progress changes", async () => {
    const panel = await mountSection();
    await setIntersecting(VISIBILITY, true);
    await scrollTo(panel, 0.4);
    stub.render.mockClear();
    await scrollTo(panel, 0.5);
    expect(stub.render).toHaveBeenCalledOnce();
  });

  it("redraws in the same task as a resize so the cleared canvas never paints blank", async () => {
    const onResize = captureResizeObserver();
    const sizes = stubElementSizes();
    const panel = await mountSection();
    await setIntersecting(VISIBILITY, true);
    await scrollTo(panel, 0.4);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    stub.render.mockClear();
    sizes.canvas = { width: 500, height: 300 };
    onResize();
    expect(stub.render).toHaveBeenCalledOnce();
  });

  it("does not resize the renderer when only the panel around the canvas widens", async () => {
    const onResize = captureResizeObserver();
    const sizes = stubElementSizes();
    await mountSection();
    stub.resize.mockClear();
    sizes.host = { width: 420, height: 300 };
    onResize();
    expect(stub.resize).not.toHaveBeenCalled();
  });

  it("resizes the renderer when the canvas itself changes size", async () => {
    const onResize = captureResizeObserver();
    const sizes = stubElementSizes();
    await mountSection();
    stub.resize.mockClear();
    sizes.canvas = { width: 1280, height: 720 };
    onResize();
    expect(stub.resize).toHaveBeenCalledWith(1280, 720);
  });
});
