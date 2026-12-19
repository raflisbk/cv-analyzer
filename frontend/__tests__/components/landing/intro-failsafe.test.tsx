import { act, render } from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { loadGsap } from "@/lib/gsap-loader";
import { useLandingIntro } from "@/hooks/use-landing-intro";

const mocks = vi.hoisted(() => ({
  playIntro: vi.fn(),
}));

vi.mock("@/components/landing/intro/play-intro", () => ({
  playIntro: mocks.playIntro,
}));

function Probe() {
  const ref = useLandingIntro();
  return (
    <>
      <div ref={ref} data-landing-loader />
      <div data-landing-hero>
        <nav data-landing-nav />
        <span data-hero-word>CV</span>
        <div data-hero-object />
      </div>
    </>
  );
}

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];

function stalledIntro(gsap: Gsap) {
  const timeline = gsap.timeline({ paused: true });
  timeline.from(
    "[data-landing-nav],[data-hero-word],[data-hero-object]",
    { autoAlpha: 0, yPercent: 120, duration: 0.6 },
    4.35,
  );
  return timeline;
}

describe("landing intro failsafe", () => {
  beforeAll(async () => {
    await import("gsap");
    await import("gsap/ScrollTrigger");
  });

  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));
    vi.stubGlobal("scrollTo", vi.fn());
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { ready: Promise.resolve() },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("finishes a stalled intro so the hero and navbar end visible", async () => {
    mocks.playIntro.mockImplementation(stalledIntro);
    const { container, unmount } = render(<Probe />);
    await vi.waitFor(() => expect(mocks.playIntro).toHaveBeenCalled(), {
      timeout: 4000,
    });
    expect(
      container.querySelector<HTMLElement>("[data-hero-word]")!.style.opacity,
    ).toBe("0");

    await act(() => vi.advanceTimersByTimeAsync(5600));

    for (const selector of [
      "[data-landing-nav]",
      "[data-hero-word]",
      "[data-hero-object]",
    ]) {
      const target = container.querySelector<HTMLElement>(selector)!;
      expect(target.style.opacity).not.toBe("0");
      expect(target.style.visibility).not.toBe("hidden");
    }
    expect(
      container.querySelector<HTMLElement>("[data-landing-loader]")!.style
        .display,
    ).toBe("none");
    unmount();
  });
});
