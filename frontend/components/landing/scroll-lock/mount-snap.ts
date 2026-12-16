import { loadGsap } from "@/lib/gsap-loader";
import { attachAnchors } from "./anchors";
import { registerLock } from "./go-to";
import { whenIntroDone } from "./guards";
import { alignInitialHash } from "./initial-hash";
import { createSnapContext } from "./snap-context";
import { createSnapMarkers } from "./snap-markers";

const SNAP_ATTRIBUTE = "data-landing-snap";

export async function mountNativeSnap() {
  const { ScrollTrigger } = await loadGsap();
  const context = createSnapContext();
  const markers = createSnapMarkers();
  const rebuild = () => markers.build();
  const cancelIntroWait = whenIntroDone(() => {
    markers.build();
    document.documentElement.setAttribute(SNAP_ATTRIBUTE, "css");
    ScrollTrigger.addEventListener("refresh", rebuild);
  });
  const unregister = registerLock(context);
  const detachAnchors = attachAnchors(context);
  const releaseHash = alignInitialHash(context, ScrollTrigger);
  return () => {
    cancelIntroWait();
    ScrollTrigger.removeEventListener("refresh", rebuild);
    document.documentElement.removeAttribute(SNAP_ATTRIBUTE);
    markers.remove();
    unregister();
    detachAnchors();
    releaseHash();
  };
}
