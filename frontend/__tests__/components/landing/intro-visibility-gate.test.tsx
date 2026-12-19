import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLandingIntro } from "@/hooks/use-landing-intro";

const mocks = vi.hoisted(() => ({
  loadGsap: vi.fn(),
}));

vi.mock("@/lib/gsap-loader", () => ({
  loadGsap: () => mocks.loadGsap(),
}));

function Probe() {
  const ref = useLandingIntro();
  return (
    <>
      <div ref={ref} data-landing-loader />
      <div data-landing-hero />
    </>
  );
}

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
}

function loaderDisplay(container: HTMLElement) {
  return container.querySelector<HTMLElement>("[data-landing-loader]")!.style
    .display;
}

describe("landing intro visibility gate", () => {
  beforeEach(() => {
    sessionStorage.clear();
    mocks.loadGsap.mockReset();
    mocks.loadGsap.mockImplementation(() => new Promise(() => {}));
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("scrollTo", vi.fn());
    document.body.style.overflow = "";
  });

  afterEach(() => {
    setVisibility("visible");
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("does not start the intro or arm the failsafe while the tab is hidden", async () => {
    setVisibility("hidden");
    const { container, unmount } = render(<Probe />);

    await act(() => vi.advanceTimersByTimeAsync(6000));

    expect(mocks.loadGsap).not.toHaveBeenCalled();
    expect(loaderDisplay(container)).not.toBe("none");
    unmount();
  });

  it("starts the intro once the tab becomes visible", async () => {
    setVisibility("hidden");
    const { unmount } = render(<Probe />);

    setVisibility("visible");
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(mocks.loadGsap).toHaveBeenCalledTimes(1);
    unmount();
  });

  it("releases the scroll lock when unmounted while still hidden", () => {
    setVisibility("hidden");
    const { unmount } = render(<Probe />);
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    document.dispatchEvent(new Event("visibilitychange"));

    expect(document.body.style.overflow).toBe("");
    expect(mocks.loadGsap).not.toHaveBeenCalled();
  });
});
