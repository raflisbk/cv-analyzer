import type { SnapContext } from "./snap-context";

const USER_INPUT = ["wheel", "touchstart", "keydown"] as const;

export function attachTravelGuards(context: SnapContext) {
  const settle = () => context.settleTravel();
  const cancel = () => context.cancelTravel();
  window.addEventListener("scroll", settle, { passive: true });
  USER_INPUT.forEach((type) =>
    window.addEventListener(type, cancel, { passive: true }),
  );
  return () => {
    window.removeEventListener("scroll", settle);
    USER_INPUT.forEach((type) => window.removeEventListener(type, cancel));
  };
}
