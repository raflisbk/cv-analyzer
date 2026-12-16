import { loadGsap } from "@/lib/gsap-loader";
import { attachAnchors } from "./anchors";
import { alignInitialHash } from "./initial-hash";
import { createKeyHandler } from "./keys";
import { registerLock } from "./go-to";
import { createLockContext } from "./lock-context";
import { mountNativeSnap } from "./mount-snap";
import { nativeSnapRequested } from "./snap-flag";
import { createWheelHandler } from "./wheel";

export async function mountScrollLock() {
  if (nativeSnapRequested()) {
    return mountNativeSnap();
  }
  const { gsap, ScrollTrigger } = await loadGsap();
  const context = createLockContext(gsap);
  const onWheel = createWheelHandler(context);
  const onKey = createKeyHandler(context);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  const unregister = registerLock(context);
  const detachAnchors = attachAnchors(context);
  const releaseHash = alignInitialHash(context, ScrollTrigger);
  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    unregister();
    detachAnchors();
    releaseHash();
    context.mover.stop();
  };
}
