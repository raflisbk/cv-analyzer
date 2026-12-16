import { containScreen, screenSize } from "@/lib/landing-laptop-screen";
import type { Fit } from "@/lib/landing-laptop-camera";

const SCREEN_ASPECT = screenSize.width / screenSize.height;

export function measureFit(
  surface: HTMLElement,
  panel: HTMLElement,
): Fit | null {
  const anchor = panel.querySelector<HTMLElement>("[data-laptop-anchor]");
  const canvas = surface.getBoundingClientRect();
  if (!anchor || canvas.width === 0 || canvas.height === 0) {
    return null;
  }
  const rest = anchor.getBoundingClientRect();
  return {
    canvas: { width: canvas.width, height: canvas.height },
    rest: {
      x: rest.left - canvas.left,
      y: rest.top - canvas.top,
      width: rest.width,
      height: rest.height,
    },
    screenWidth: containScreen(canvas.width, canvas.height, SCREEN_ASPECT)
      .width,
  };
}
