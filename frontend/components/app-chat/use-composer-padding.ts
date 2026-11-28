"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

export const COMPOSER_CLEARANCE_PX = 24;

export function composerPadding(height: number) {
  return height + COMPOSER_CLEARANCE_PX;
}

export function useComposerPadding(ref: RefObject<HTMLElement | null>) {
  const [padding, setPadding] = useState(composerPadding(0));
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const measure = () =>
      setPadding(composerPadding(element.getBoundingClientRect().height));
    measure();
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return padding;
}
