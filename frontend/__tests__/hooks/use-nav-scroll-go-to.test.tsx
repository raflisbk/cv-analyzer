import { act, renderHook } from "@testing-library/react";
import type { MouseEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const goTo = vi.hoisted(() => vi.fn());
vi.mock("@/components/landing/scroll-lock/go-to", () => ({ goTo }));

import { useNavScroll } from "@/hooks/use-nav-scroll";

const FRAME_MS = 16;
let clock = 0;
let frames: FrameRequestCallback[] = [];

function layout() {
  document.body.innerHTML =
    '<a id="link" href="#report">r</a><section id="report"></section>';
  const section = document.getElementById("report")!;
  section.getBoundingClientRect = () => ({ top: 2000 }) as DOMRect;
  return document.getElementById("link") as HTMLAnchorElement;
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
});
afterEach(() => {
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
});
