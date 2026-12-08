import type { loadGsap } from "@/lib/gsap-loader";
import { MOVE_SECONDS } from "./thresholds";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];

export function createMover(gsap: Gsap) {
  let tween: ReturnType<Gsap["to"]> | null = null;
  const place = (top: number) => window.scrollTo({ top, behavior: "instant" });
  const stop = () => {
    tween?.kill();
    tween = null;
  };
  return {
    busy: () => tween !== null,
    stop,
    jump(top: number) {
      stop();
      place(top);
    },
    glide(to: number, seconds = MOVE_SECONDS, onSettled?: () => void) {
      stop();
      const cursor = { y: window.scrollY };
      tween = gsap.to(cursor, {
        y: to,
        duration: seconds,
        ease: "power2.inOut",
        onUpdate: () => place(cursor.y),
        onComplete: () => {
          place(to);
          tween = null;
          onSettled?.();
        },
      });
    },
  };
}

export type Mover = ReturnType<typeof createMover>;
