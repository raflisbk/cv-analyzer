"use client";

import { useEffect, useRef, type RefObject } from "react";

const NEAR_BOTTOM_PX = 160;
const PANEL_FALLBACK_MS = 600;

function pinToBottom(element: HTMLElement) {
  element.scrollTop = element.scrollHeight;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useChatAutoscroll(
  signature: string,
  hasContent: boolean,
  panelOpen: boolean,
  content: RefObject<HTMLElement | null>,
  column: RefObject<HTMLElement | null>,
) {
  const ref = useRef<HTMLDivElement>(null);
  const settled = useRef(false);
  const pinned = useRef(true);
  useEffect(() => {
    const element = ref.current;
    if (!element || !hasContent) {
      return;
    }
    const gap = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (!settled.current || gap < NEAR_BOTTOM_PX) {
      pinToBottom(element);
    }
    settled.current = true;
  }, [signature, hasContent]);
  useEffect(() => {
    const element = ref.current;
    const inner = content.current;
    if (!element || !inner || typeof ResizeObserver === "undefined") {
      return;
    }
    const track = () => {
      pinned.current =
        element.scrollHeight - element.scrollTop - element.clientHeight <
        NEAR_BOTTOM_PX;
    };
    const follow = new ResizeObserver(() => {
      if (pinned.current) {
        pinToBottom(element);
      }
    });
    element.addEventListener("scroll", track, { passive: true });
    follow.observe(inner);
    return () => {
      element.removeEventListener("scroll", track);
      follow.disconnect();
    };
  }, [content, hasContent]);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const element = ref.current;
    const left = column.current;
    if (!element || !left) {
      return;
    }
    const repin = () => pinToBottom(element);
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
  }, [panelOpen, column]);
  return ref;
}
