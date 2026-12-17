import { act, renderHook } from "@testing-library/react";
import type { MouseEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const goTo = vi.hoisted(() => vi.fn());
vi.mock("@/components/landing/scroll-lock/go-to", () => ({ goTo }));

import { useNavScroll } from "@/hooks/use-nav-scroll";

const FRAME_MS = 16;
let clock = 0;
let frames: FrameRequestCallback[] = [];

function layout(
  sectionMarkup = '<section id="report"></section>',
  offsetTop = 2000,
) {
  document.body.innerHTML = `<a id="link" href="#report">r</a>${sectionMarkup}`;
  const section = document.getElementById("report")!;
  const outer = section.closest<HTMLElement>(".pin-spacer") ?? section;
  Object.defineProperty(outer, "offsetTop", { value: offsetTop });
  section.getBoundingClientRect = () =>
    ({ top: 2064 - window.scrollY }) as DOMRect;
  return document.getElementById("link") as HTMLAnchorElement;
}

function lastScrollTop() {
  const calls = vi.mocked(window.scrollTo).mock.calls;
  return (calls[calls.length - 1][0] as ScrollToOptions).top;
}

function startAt(scrollY: number) {
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    value: scrollY,
  });
}

function click(sectionId: string, anchor: HTMLAnchorElement) {
  const { result } = renderHook(() => useNavScroll());
  const event = {
    preventDefault: vi.fn(),
  } as unknown as MouseEvent<HTMLAnchorElement>;
  act(() => result.current(event, sectionId, anchor));
  return event;
}

function runFrames(count: number) {
  for (let step = 0; step < count; step++) {
    clock += FRAME_MS * 200;
    const pending = frames;
    frames = [];
    act(() => pending.forEach((run) => run(clock)));
  }
}

beforeEach(() => {
  clock = 1000;
  frames = [];
  goTo.mockReset();
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
    frames.push(run);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  startAt(0);
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: 30_000,
  });
});
afterEach(() => {
  document.body.removeAttribute("style");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("navbar flight and the section lock", () => {
  it("hands the scroll to the lock mover for the flight's duration", () => {
    goTo.mockReturnValue(true);
    click("report", layout());
    expect(goTo).toHaveBeenCalledWith(
      "report",
      expect.objectContaining({ seconds: expect.any(Number) }),
    );
    runFrames(40);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("still ends the flight and removes the plane once the mover owns the scroll", () => {
    goTo.mockReturnValue(true);
    click("report", layout());
    runFrames(60);
    expect(document.querySelector("img")).toBeNull();
  });

  it("scrolls by itself when the lock is off", () => {
    goTo.mockReturnValue(false);
    click("report", layout());
    runFrames(3);
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("does nothing for a section that is not on the page", () => {
    const event = click("missing", layout());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(goTo).not.toHaveBeenCalled();
  });

  it("lands on the layout top while the section still wears its entrance transform", () => {
    goTo.mockReturnValue(false);
    startAt(500);
    click("report", layout());
    runFrames(60);
    expect(lastScrollTop()).toBe(2000);
  });

  it("ignores the anchor scroll margin so the flight ends on the snap point", () => {
    goTo.mockReturnValue(false);
    click(
      "report",
      layout('<section id="report" style="scroll-margin-top: 68px"></section>'),
    );
    runFrames(60);
    expect(lastScrollTop()).toBe(2000);
  });

  it("adds the body offset while an open menu locks the body as the offset parent", () => {
    goTo.mockReturnValue(false);
    startAt(10_000);
    const anchor = layout(undefined, 1984);
    document.body.style.position = "relative";
    document.body.getBoundingClientRect = () =>
      ({ top: 16 - window.scrollY }) as DOMRect;
    click("report", anchor);
    runFrames(60);
    expect(lastScrollTop()).toBe(2000);
  });

  it("lands on the pin spacer of a pinned section", () => {
    goTo.mockReturnValue(false);
    startAt(9000);
    click(
      "report",
      layout('<div class="pin-spacer"><section id="report"></section></div>'),
    );
    runFrames(60);
    expect(lastScrollTop()).toBe(2000);
  });

  it("stops at the end of the page for a section below the last screen", () => {
    goTo.mockReturnValue(false);
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 2400,
    });
    click("report", layout());
    runFrames(60);
    expect(lastScrollTop()).toBe(2400 - window.innerHeight);
  });
});
