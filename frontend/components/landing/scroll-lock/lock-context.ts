import type { loadGsap } from "@/lib/gsap-loader";
import { lockEnabled } from "./guards";
import { createIntent } from "./intent";
import { createMover } from "./mover";
import { planScroll, type Direction, type Viewport } from "./plan";
import { blockById, collectBlocks } from "./sections";
import { MOVE_SECONDS } from "./thresholds";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];

function readViewport(): Viewport {
  return {
    height: window.innerHeight,
    maxScroll: document.documentElement.scrollHeight - window.innerHeight,
  };
}

export function createLockContext(gsap: Gsap) {
  const intent = createIntent(() => performance.now());
  const mover = createMover(gsap);
  return {
    intent,
    mover,
    plan: (direction: Direction) =>
      planScroll(collectBlocks(), window.scrollY, readViewport(), direction),
    travel(to: number, seconds: number, cooldown: number) {
      intent.hold(seconds * 1000 + cooldown);
      mover.glide(to, seconds);
    },
    goTo(id: string, instant = false) {
      const block = lockEnabled() && blockById(collectBlocks(), id);
      if (!block) {
        return false;
      }
      const to = Math.min(block.top, readViewport().maxScroll);
      if (instant) {
        mover.jump(to);
      } else {
        intent.hold(MOVE_SECONDS * 1000);
        mover.glide(to);
      }
      return true;
    },
  };
}

export type LockContext = ReturnType<typeof createLockContext>;
