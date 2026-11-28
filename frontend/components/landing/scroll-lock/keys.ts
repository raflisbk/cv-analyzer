import { lockEnabled, ownsKey } from "./guards";
import type { LockContext } from "./lock-context";
import type { Direction } from "./plan";
import {
  ARROW_STEP_PX,
  MOVE_SECONDS,
  PAGE_STEP_RATIO,
  STEP_SECONDS,
} from "./thresholds";

const KEY_DIRECTIONS: Record<string, Direction> = {
  PageDown: 1,
  PageUp: -1,
  ArrowDown: 1,
  ArrowUp: -1,
};

function keyDirection(event: KeyboardEvent): Direction | null {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return null;
  }
  if (event.key === " ") {
    return event.shiftKey ? -1 : 1;
  }
  return event.shiftKey ? null : (KEY_DIRECTIONS[event.key] ?? null);
}

function keyStep(event: KeyboardEvent) {
  return event.key.startsWith("Arrow")
    ? ARROW_STEP_PX
    : window.innerHeight * PAGE_STEP_RATIO;
}

export function createKeyHandler(context: LockContext) {
  return (event: KeyboardEvent) => {
    const direction = keyDirection(event);
    if (!direction || event.defaultPrevented) {
      return;
    }
    if (!lockEnabled() || ownsKey(event)) {
      return;
    }
    if (event.repeat || context.intent.held() || context.mover.busy()) {
      event.preventDefault();
      return;
    }
    const plan = context.plan(direction);
    if (plan.kind === "none") {
      return;
    }
    event.preventDefault();
    if (plan.kind === "move") {
      context.travel(plan.to, MOVE_SECONDS, 0, plan.anchor);
      return;
    }
    const target = window.scrollY + direction * keyStep(event);
    const bounded =
      direction > 0
        ? Math.min(target, plan.limit)
        : Math.max(target, plan.limit);
    context.travel(bounded, STEP_SECONDS, 0);
  };
}
