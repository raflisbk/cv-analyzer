"use client";

import { useState } from "react";

const WIDE_LAYOUT = "(min-width: 1100px)";

function initialPanelOpen(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return true;
  }
  return window.matchMedia(WIDE_LAYOUT).matches;
}

export function useAppWorkspaceEditorPanel() {
  const [open, setOpen] = useState(initialPanelOpen);
  return { open, toggle: () => setOpen((value) => !value) };
}
