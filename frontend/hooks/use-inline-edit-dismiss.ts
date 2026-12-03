"use client";

import { useEffect, useRef } from "react";

export function useInlineEditDismiss<T extends HTMLElement>(
  onClose: () => void,
  returnFocus?: () => void,
) {
  const ref = useRef<T>(null);
  const closeRef = useRef(onClose);
  const returnRef = useRef(returnFocus);
  closeRef.current = onClose;
  returnRef.current = returnFocus;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeRef.current();
      }
    };
    const onPointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        closeRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
      returnRef.current?.();
    };
  }, []);
  return ref;
}
