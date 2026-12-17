import { describe, expect, it } from "vitest";
import { shadowKey } from "@/components/landing/sections/laptop/three/animation";
import { keyPressTime } from "@/lib/landing-laptop-timeline";

describe("shadow key", () => {
  it("changes while the lid opens", () => {
    expect(shadowKey(0.2)).not.toBe(shadowKey(0.3));
  });

  it("stays the same while only the camera zooms", () => {
    expect(shadowKey(0.9)).toBe(shadowKey(1));
  });

  it("changes when a key is held down", () => {
    const pressed = keyPressTime(3);
    expect(shadowKey(pressed + 0.001)).not.toBe(shadowKey(pressed - 0.001));
  });

  it("changes when the trackpad is clicked", () => {
    expect(shadowKey(0.84)).not.toBe(shadowKey(0.82));
  });
});
