"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { GeniePhase } from "./use-pathy-genie";

export function useGenieFocusSwap(
  phase: GeniePhase,
  figure: RefObject<HTMLElement | null>,
  button: RefObject<HTMLElement | null>,
) {
  const wasOpen = useRef(false);
  useEffect(() => {
    if (phase === "open") {
      wasOpen.current = true;
      figure.current?.focus();
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      button.current?.focus();
    }
  }, [phase, figure, button]);
}
