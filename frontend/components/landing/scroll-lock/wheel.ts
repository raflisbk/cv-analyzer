import { lockEnabled, ownsWheel } from "./guards";
import type { LockContext } from "./lock-context";
import type { Direction } from "./plan";
import {
  INERTIA_COOLDOWN_MS,
  LINE_HEIGHT_PX,
  MOVE_SECONDS,
} from "./thresholds";

function pixelDelta(event: WheelEvent) {
  if (event.deltaMode === 1) {
    return event.deltaY * LINE_HEIGHT_PX;
  }
  return event.deltaMode === 2
    ? event.deltaY * window.innerHeight
    : event.deltaY;
}

function reachesLimit(limit: number, delta: number, direction: Direction) {
  return direction * (limit - (window.scrollY + delta)) <= 0;
}

export function createWheelHandler(context: LockContext) {
  return (event: WheelEvent) => {
    if (event.ctrlKey || event.deltaY === 0) {
      return;
    }
    if (!lockEnabled() || ownsWheel(event.target)) {
      return;
    }
    const at = event.timeStamp;
    context.intent.see(at);
    if (context.intent.held(at) || context.mover.busy()) {
      event.preventDefault();
      return;
    }
    const delta = pixelDelta(event);
    const direction: Direction = delta > 0 ? 1 : -1;
    const plan = context.plan(direction);
    if (plan.kind === "inside") {
      if (reachesLimit(plan.limit, delta, direction)) {
        event.preventDefault();
        context.mover.jump(plan.limit);
        context.intent.hold(INERTIA_COOLDOWN_MS, at);
      }
      return;
    }
    event.preventDefault();
    if (plan.kind === "move" && context.intent.push(delta, at) !== 0) {
      context.travel(
        plan.to,
        MOVE_SECONDS,
        INERTIA_COOLDOWN_MS,
        plan.anchor,
        at,
      );
    }
  };
}
