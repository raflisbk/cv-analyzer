import { INTENT_IDLE_MS, WHEEL_INTENT_PX } from "./thresholds";
import type { Direction } from "./plan";

export function createIntent(now: () => number) {
  let total = 0;
  let lastAt = 0;
  let heldUntil = 0;
  return {
    held: () => now() < heldUntil,
    hold: (milliseconds: number) => {
      heldUntil = now() + milliseconds;
      total = 0;
    },
    push(delta: number): Direction | 0 {
      const at = now();
      const flipped = Math.sign(delta) !== Math.sign(total);
      if (at - lastAt > INTENT_IDLE_MS || flipped) {
        total = 0;
      }
      lastAt = at;
      total += delta;
      if (Math.abs(total) < WHEEL_INTENT_PX) {
        return 0;
      }
      const direction = total > 0 ? 1 : -1;
      total = 0;
      return direction;
    },
  };
}

export type Intent = ReturnType<typeof createIntent>;
