import { describe, expect, it, vi } from "vitest";
import { ctaMotion } from "@/components/landing/motion/cta";
import { faqMotion } from "@/components/landing/motion/faq";
import { featuresMotion } from "@/components/landing/motion/features";
import { footerMotion } from "@/components/landing/motion/footer";
import { playOnce } from "@/components/landing/motion/once";
import { productsMotion } from "@/components/landing/motion/products";
import { reportMotion } from "@/components/landing/motion/report";

type Callback = () => void;

function fakeTimeline(trigger?: { pin?: unknown; kill: () => void }) {
  const callbacks = new Map<string, Callback>();
  const chain: Record<string, unknown> = {
    scrollTrigger: trigger,
    eventCallback: (name: string, run: Callback) => callbacks.set(name, run),
    progress: () => 0,
  };
  chain.from = () => chain;
  return { timeline: chain as never, callbacks };
}

describe("playOnce", () => {
  it("lets go of the scroll trigger once the timeline completes", () => {
    const kill = vi.fn();
    const { timeline, callbacks } = fakeTimeline({ kill });
    playOnce(timeline);
    callbacks.get("onComplete")!();
    expect(kill).toHaveBeenCalledWith(false, true);
  });

  it("never kills a trigger that pins the section", () => {
    const kill = vi.fn();
    const { timeline, callbacks } = fakeTimeline({ pin: {}, kill });
    playOnce(timeline);
    callbacks.get("onComplete")!();
    expect(kill).not.toHaveBeenCalled();
  });

  it("tolerates a timeline without a scroll trigger", () => {
    const { timeline, callbacks } = fakeTimeline();
    playOnce(timeline);
    expect(() => callbacks.get("onComplete")!()).not.toThrow();
  });
});

describe("section entrance motions", () => {
  const motions = {
    products: productsMotion,
    cta: ctaMotion,
    report: reportMotion,
    features: featuresMotion,
    faq: faqMotion,
    footer: footerMotion,
  };

  it.each(Object.entries(motions))("%s plays once", (_name, motion) => {
    const kill = vi.fn();
    const { timeline, callbacks } = fakeTimeline({ kill });
    motion({} as never, document.createElement("section"), timeline);
    callbacks.get("onComplete")!();
    expect(kill).toHaveBeenCalledOnce();
  });
});
