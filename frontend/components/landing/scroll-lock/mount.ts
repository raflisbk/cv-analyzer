import { loadGsap } from "@/lib/gsap-loader";
import { attachAnchors } from "./anchors";
import { alignInitialHash } from "./initial-hash";
import { createKeyHandler } from "./keys";
import { createLockContext } from "./lock-context";
import { createWheelHandler } from "./wheel";

export async function mountScrollLock() {
  const { gsap, ScrollTrigger } = await loadGsap();
  const context = createLockContext(gsap);
  const onWheel = createWheelHandler(context);
  const onKey = createKeyHandler(context);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  const detachAnchors = attachAnchors(context);
  const releaseHash = alignInitialHash(context, ScrollTrigger);
  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    detachAnchors();
    releaseHash();
    context.mover.stop();
  };
}
