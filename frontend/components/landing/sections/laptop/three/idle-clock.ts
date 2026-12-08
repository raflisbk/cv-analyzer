import type { SliceClock } from "./slices";

export const QUIET_MS = 250;
export const MAX_WAIT_MS = 1500;
const RETRY_MS = 100;
const INPUT_EVENTS = ["wheel", "scroll", "touchmove", "keydown"] as const;

let lastInput = 0;
let attached = false;

function trackInput() {
  if (attached) {
    return;
  }
  attached = true;
  INPUT_EVENTS.forEach((name) =>
    window.addEventListener(
      name,
      () => {
        lastInput = performance.now();
      },
      { passive: true, capture: true },
    ),
  );
}

export const idleClock: SliceClock = {
  now: () => performance.now(),
  schedule: (run) => {
    trackInput();
    const queuedAt = performance.now();
    const tick = () => {
      const now = performance.now();
      const quiet = now - lastInput >= QUIET_MS;
      if (quiet || now - queuedAt >= MAX_WAIT_MS) {
        run();
        return;
      }
      setTimeout(() => requestAnimationFrame(tick), RETRY_MS);
    };
    requestAnimationFrame(tick);
  },
};
