"use client";

import { useEffect, useState } from "react";

const COMPOSER_SELECTOR = '[data-tour="home-composer"]';
const CORNER_WIDTH = 76;
const CORNER_HEIGHT = 72;
const GAP = 12;

function liftFor(rect: DOMRect): number | null {
  const overlapsX = rect.right > window.innerWidth - CORNER_WIDTH;
  const overlapsY = rect.bottom > window.innerHeight - CORNER_HEIGHT;
  return overlapsX && overlapsY ? window.innerHeight - rect.top + GAP : null;
}

export function useGenieLift(enabled: boolean): number | null {
  const [lift, setLift] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) {
      setLift(null);
      return;
    }
    let frame = 0;
    let observed: Element | null = null;
    const resizer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => schedule());
    const measure = () => {
      frame = 0;
      const composer = document.querySelector(COMPOSER_SELECTOR);
      if (composer !== observed) {
        if (observed) resizer?.unobserve(observed);
        if (composer) resizer?.observe(composer);
        observed = composer;
      }
      setLift(composer ? liftFor(composer.getBoundingClientRect()) : null);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      resizer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [enabled]);
  return lift;
}
