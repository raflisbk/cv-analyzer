import type { loadGsap } from "@/lib/gsap-loader";
import { whenIntroDone } from "./guards";
import type { SectionNavigator } from "./lock-context";
import { HASH_SETTLE_MS } from "./thresholds";

type ScrollTriggerApi = Awaited<ReturnType<typeof loadGsap>>["ScrollTrigger"];

export function alignInitialHash(
  context: SectionNavigator,
  ScrollTrigger: ScrollTriggerApi,
) {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) {
    return () => {};
  }
  const align = () => context.goTo(id, { instant: true });
  let startedAt = 0;
  const settle = () => {
    if (performance.now() - startedAt < HASH_SETTLE_MS) {
      align();
    }
  };
  const release = () => {
    ScrollTrigger.removeEventListener("refresh", settle);
    window.removeEventListener("wheel", release);
    window.removeEventListener("keydown", release);
  };
  const cancelIntroWait = whenIntroDone(() => {
    startedAt = performance.now();
    align();
    ScrollTrigger.addEventListener("refresh", settle);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("keydown", release);
    window.setTimeout(release, HASH_SETTLE_MS);
  });
  return () => {
    cancelIntroWait();
    release();
  };
}
