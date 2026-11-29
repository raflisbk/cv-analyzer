"use client";

import { useEffect, useState } from "react";

const DIALOG_SELECTOR =
  '[role="dialog"]:not([data-genie-panel]),[aria-modal="true"]';

export function useDialogOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () =>
      setOpen(Boolean(document.querySelector(DIALOG_SELECTOR)));
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["role", "aria-modal"],
    });
    return () => observer.disconnect();
  }, []);
  return open;
}
