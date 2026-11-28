import type { loadGsap } from "@/lib/gsap-loader";
import { playOnce } from "./once";

type Gsap = Awaited<ReturnType<typeof loadGsap>>["gsap"];

export function productsMotion(
  _gsap: Gsap,
  panel: HTMLElement,
  tl: ReturnType<Gsap["timeline"]>,
) {
  playOnce(tl);
  tl.from(panel.querySelector("h2"), { autoAlpha: 0, y: 12, duration: 0.3 });
}
