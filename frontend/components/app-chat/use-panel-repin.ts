"use client";

import { useEffect, useRef, type RefObject } from "react";

const PANEL_FALLBACK_MS = 600;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function usePanelRepin(
  panelOpen: boolean,
  scroll: RefObject<HTMLElement | null>,
  column: RefObject<HTMLElement | null>,
) {
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const element = scroll.current;
    const left = column.current;
    if (!element || !left) {
      return;
    }
    const repin = () => {
      element.scrollTop = element.scrollHeight;
    };
    if (reducedMotion()) {
      requestAnimationFrame(repin);
      return;
    }
    const onEnd = (event: TransitionEvent) => {
      if (event.target === left && event.propertyName === "margin-right") {
        repin();
      }
    };
    left.addEventListener("transitionend", onEnd);
    const fallback = setTimeout(repin, PANEL_FALLBACK_MS);
    return () => {
      left.removeEventListener("transitionend", onEnd);
      clearTimeout(fallback);
    };
  }, [panelOpen, scroll, column]);
}
