"use client";

import { useEffect, type RefObject } from "react";

export function useGenieOutsideClick(
  active: boolean,
  inside: RefObject<HTMLElement | null>,
  close: () => void,
) {
  useEffect(() => {
    if (!active) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!inside.current?.contains(target)) {
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [active, inside, close]);
}
