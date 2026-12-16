import { lockEnabled } from "./guards";
import type { GoToOptions } from "./lock-context";
import { blockById, collectBlocks } from "./sections";

export function createSnapContext() {
  return {
    goTo(id: string, options: GoToOptions = {}) {
      const block = lockEnabled() && blockById(collectBlocks(), id);
      if (!block) {
        return false;
      }
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: Math.max(0, Math.min(block.top, maxScroll)),
        behavior: options.instant ? "instant" : "smooth",
      });
      return true;
    },
  };
}
