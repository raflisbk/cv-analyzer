import type { loadGsap } from "@/lib/gsap-loader";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];
type Timeline = ReturnType<Gsap["timeline"]>;

export function playOnce(timeline: Timeline) {
  timeline.eventCallback("onComplete", () => {
    const trigger = timeline.scrollTrigger;
    if (trigger && !trigger.pin) {
      trigger.kill(false, true);
    }
  });
}
