import { afterEach, describe, expect, it, vi } from "vitest";
import { pixelRatioFor } from "@/components/landing/sections/laptop/three/renderer";
import { createScreenSurface } from "@/components/landing/sections/laptop/three/screen-canvas";
import type { ScreenState } from "@/lib/landing-laptop-screen-state";
import { screenState } from "@/lib/landing-laptop-screen-state";

vi.mock("@/components/landing/sections/laptop/three/legend-textures", () => ({
  crispTexture: () => ({ needsUpdate: false }),
}));
vi.mock("@/components/landing/sections/laptop/three/screen-paint", () => ({
  paintBoot: vi.fn(),
  paintCard: vi.fn(),
  paintGlare: vi.fn(),
  paintPaper: vi.fn(),
  paintPointer: vi.fn(),
}));

afterEach(() => vi.unstubAllGlobals());

function surfaceWithContext() {
  const context = new Proxy({}, { get: () => vi.fn(), set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as never,
  );
  return createScreenSurface({} as never, vi.fn());
}

describe("pixel ratio", () => {
  it.each([
    [1, 1],
    [1.25, 1.25],
    [2, 1.5],
    [3, 1.5],
  ])("device ratio %s renders at %s", (device, expected) => {
    vi.stubGlobal("devicePixelRatio", device);
    expect(pixelRatioFor()).toBe(expected);
  });
});

describe("screen texture", () => {
  it("uploads a new texture when the screen state changes", () => {
    const surface = surfaceWithContext();
    surface.draw(screenState(0.3));
    expect(surface.texture.needsUpdate).toBe(true);
  });

  it("keeps the uploaded texture when the screen state is unchanged", () => {
    const surface = surfaceWithContext();
    const state: ScreenState = screenState(0.3);
    surface.draw(state);
    surface.texture.needsUpdate = false;
    surface.draw({ ...state });
    expect(surface.texture.needsUpdate).toBe(false);
  });

  it("uploads again once the screen state moves on", () => {
    const surface = surfaceWithContext();
    surface.draw(screenState(0.3));
    surface.texture.needsUpdate = false;
    surface.draw(screenState(0.35));
    expect(surface.texture.needsUpdate).toBe(true);
  });
});
