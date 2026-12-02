"use client";

import { useEffect, useState } from "react";

const WIDE_LAYOUT = "(min-width: 1100px)";

function initialPanelOpen(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return true;
  }
  return window.matchMedia(WIDE_LAYOUT).matches;
}

export function useAppWorkspaceEditorPanel() {
  const [open, setOpen] = useState(initialPanelOpen);
  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !window.matchMedia(WIDE_LAYOUT).matches) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return {
    open,
    toggle: () => setOpen((value) => !value),
    close: () => setOpen(false),
  };
}
