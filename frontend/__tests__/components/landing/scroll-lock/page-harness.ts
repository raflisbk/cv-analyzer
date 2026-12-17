import { vi } from "vitest";
import type { Block } from "@/components/landing/scroll-lock/sections";

export const VIEWPORT = 900;
export const BLOCKS: Block[] = [
  { id: "hero", top: 0, bottom: 900, scrolls: true },
  { id: "products", top: 900, bottom: 1800, scrolls: true },
  { id: "report", top: 1800, bottom: 2700, scrolls: true },
  { id: "features", top: 2700, bottom: 13500, scrolls: true },
  { id: "how", top: 13500, bottom: 14400, scrolls: true },
  { id: "footer", top: 14400, bottom: 15000, scrolls: true },
];

export const harness = {
  y: 0,
  now: 10_000,
  blocks: BLOCKS,
  media: { reduced: false, coarse: false },
};

export const sectionsMock = {
  collectBlocks: () => harness.blocks,
  blockById: (blocks: Block[], id: string) =>
    blocks.find((block) => block.id === id),
};

const pendingTweens: Array<() => void> = [];

export function fakeGsap() {
  return {
    to: (
      cursor: { y: number },
      vars: { y: number; onUpdate: () => void; onComplete: () => void },
    ) => {
      cursor.y = vars.y;
      vars.onUpdate();
      pendingTweens.push(vars.onComplete);
      return { kill: vi.fn(() => pendingTweens.pop()) };
    },
  };
}

export const scrollTrigger = {
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
};

export function installPage(startY = 0) {
  harness.y = startY;
  harness.now = 10_000;
  pendingTweens.length = 0;
  harness.blocks = BLOCKS;
  harness.media = { reduced: false, coarse: false };
  document.body.innerHTML = "";
  document.body.removeAttribute("data-scroll-locked");
  window.localStorage.setItem("landing-snap", "off");
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    get: () => harness.y,
  });
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    value: VIEWPORT,
  });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: 15_000,
  });
  window.scrollTo = vi.fn((arg: ScrollToOptions | number) => {
    harness.y = typeof arg === "number" ? arg : (arg.top ?? harness.y);
  }) as typeof window.scrollTo;
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes("reduce")
      ? harness.media.reduced
      : harness.media.coarse,
  })) as unknown as typeof window.matchMedia;
  vi.spyOn(performance, "now").mockImplementation(() => harness.now);
}

export function advance(milliseconds: number) {
  harness.now += milliseconds;
  pendingTweens.splice(0).forEach((complete) => complete());
}

export function wheel(deltaY: number, target: Element = document.body) {
  const event = new WheelEvent("wheel", {
    deltaY,
    cancelable: true,
    bubbles: true,
  });
  Object.defineProperty(event, "timeStamp", { value: harness.now });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

export function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", {
    key,
    cancelable: true,
    bubbles: true,
    ...init,
  });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event.defaultPrevented;
}
