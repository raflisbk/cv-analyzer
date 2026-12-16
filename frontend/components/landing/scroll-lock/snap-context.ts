import { lockEnabled } from "./guards";
import type { GoToOptions } from "./lock-context";
import { blockById, collectBlocks } from "./sections";
import { EDGE_EPSILON } from "./thresholds";

function blockTop(id: string) {
  const block = blockById(collectBlocks(), id);
  if (!block) {
    return null;
  }
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(block.top, maxScroll));
}

export function createSnapContext() {
  let travel: { id: string; top: number } | null = null;
  return {
    goTo(id: string, options: GoToOptions = {}) {
      const top = lockEnabled() ? blockTop(id) : null;
      if (top === null) {
        return false;
      }
      const behavior = options.instant ? "instant" : "smooth";
      travel = options.instant ? null : { id, top };
      window.scrollTo({ top, behavior });
      return true;
    },
    resumeTravel() {
      const top = travel && blockTop(travel.id);
      if (travel && top !== null) {
        travel.top = top;
        window.scrollTo({ top, behavior: "smooth" });
      }
    },
    settleTravel() {
      if (travel && Math.abs(window.scrollY - travel.top) <= EDGE_EPSILON) {
        travel = null;
      }
    },
    cancelTravel() {
      travel = null;
    },
  };
}

export type SnapContext = ReturnType<typeof createSnapContext>;
