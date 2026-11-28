import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type TriggerConfig = { onUpdate: () => void; onRefresh: () => void };

const mocks = vi.hoisted(() => ({ config: null as TriggerConfig | null }));

vi.mock("@/lib/gsap-loader", () => ({
  loadGsap: async () => ({
    ScrollTrigger: {
      create: (config: TriggerConfig) => {
        mocks.config = config;
        return { kill: vi.fn() };
      },
      refresh: vi.fn(),
    },
  }),
}));

import { startProcessIris } from "@/components/landing/motion/process";

const wrapperTop = { value: 900 };

function mountDom() {
  document.body.innerHTML =
    "<section><div data-laptop-screen></div></section><div id='wrapper'></div><div id='panel'></div>";
  const wrapper = document.getElementById("wrapper")!;
  wrapper.getBoundingClientRect = () => ({ top: wrapperTop.value }) as DOMRect;
  return { wrapper, panel: document.getElementById("panel")! };
}

beforeEach(() => {
  wrapperTop.value = 900;
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  window.matchMedia = vi.fn(() => ({ matches: false })) as never;
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: 1440,
  });
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    value: 900,
  });
});

afterEach(() => vi.restoreAllMocks());

describe("process iris paint", () => {
  it("skips repainting while the iris stays fully open", async () => {
    const { wrapper, panel } = mountDom();
    await startProcessIris(wrapper, panel, () => false);
    wrapperTop.value = -50;
    mocks.config!.onUpdate();
    panel.style.clipPath = "inset(0px)";
    mocks.config!.onUpdate();
    expect(panel.style.clipPath).toBe("inset(0px)");
  });

  it("paints every update while the iris is moving", async () => {
    const { wrapper, panel } = mountDom();
    await startProcessIris(wrapper, panel, () => false);
    wrapperTop.value = 450;
    mocks.config!.onUpdate();
    expect(panel.style.clipPath).toMatch(/^circle\(/);
    wrapperTop.value = 300;
    mocks.config!.onUpdate();
    const moving = panel.style.clipPath;
    wrapperTop.value = 200;
    mocks.config!.onUpdate();
    expect(panel.style.clipPath).not.toBe(moving);
  });

  it("repaints on refresh even when the progress is unchanged", async () => {
    const { wrapper, panel } = mountDom();
    await startProcessIris(wrapper, panel, () => false);
    wrapperTop.value = -50;
    mocks.config!.onUpdate();
    panel.style.clipPath = "inset(0px)";
    mocks.config!.onRefresh();
    expect(panel.style.clipPath).toBe("none");
  });

  it("paints again when the viewport size changes", async () => {
    const { wrapper, panel } = mountDom();
    await startProcessIris(wrapper, panel, () => false);
    wrapperTop.value = -50;
    mocks.config!.onUpdate();
    panel.style.translate = "1px 2px";
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 800,
    });
    mocks.config!.onUpdate();
    expect(panel.style.translate).toBe("none");
  });
});
