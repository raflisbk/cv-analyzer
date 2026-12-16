import type { loadGsap } from "@/lib/gsap-loader";
import { lockEnabled } from "./guards";
import { createIntent } from "./intent";
import { createMover } from "./mover";
import {
  landingAt,
  planScroll,
  type Anchor,
  type Direction,
  type Viewport,
} from "./plan";
import { blockById, collectBlocks } from "./sections";
import { EDGE_EPSILON, MOVE_SECONDS, REFINE_MAX_PX } from "./thresholds";

export type GoToOptions = {
  instant?: boolean;
  seconds?: number;
};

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
  const refine = (anchor?: Anchor) => {
    const block = anchor && blockById(collectBlocks(), anchor.id);
    if (!anchor || !block) {
      return;
    }
    const exact = landingAt(block, anchor.edge, readViewport());
    const drift = Math.abs(exact - window.scrollY);
    if (drift > EDGE_EPSILON && drift <= REFINE_MAX_PX) {
      mover.jump(exact);
    }
  };
  return {
    intent,
    mover,
    plan: (direction: Direction) =>
      planScroll(collectBlocks(), window.scrollY, readViewport(), direction),
    travel(
      to: number,
      seconds: number,
      cooldown: number,
      anchor?: Anchor,
      at?: number,
    ) {
      intent.hold(seconds * 1000 + cooldown, at);
      mover.glide(to, seconds, () => refine(anchor));
    },
    goTo(id: string, options: GoToOptions = {}) {
      const block = lockEnabled() && blockById(collectBlocks(), id);
      if (!block) {
        return false;
      }
      const { instant = false, seconds = MOVE_SECONDS } = options;
      const to = Math.min(block.top, readViewport().maxScroll);
      if (instant) {
        mover.jump(to);
        return true;
      }
      const anchor: Anchor = { id, edge: "top" };
      intent.hold(seconds * 1000);
      mover.glide(to, seconds, () => refine(anchor));
      return true;
    },
  };
}

export type LockContext = ReturnType<typeof createLockContext>;

export type SectionNavigator = Pick<LockContext, "goTo">;
