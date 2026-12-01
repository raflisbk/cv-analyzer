"use client";

import { useCallback, useEffect, useState } from "react";
import {
  reportSectionIds,
  reportSectionIndex,
} from "@/lib/app-report/sections";

const NEXT_KEYS = new Set(["ArrowDown", "ArrowRight", "j"]);
const PREVIOUS_KEYS = new Set(["ArrowUp", "ArrowLeft", "k"]);

function initialIndex() {
  if (typeof window === "undefined") {
    return 0;
  }
  const url = new URL(window.location.href);
  const fromQuery = reportSectionIndex(url.searchParams.get("section"));
  const fromHash = reportSectionIndex(url.hash);
  return Math.max(fromQuery, fromHash, 0);
}

function writeSection(index: number) {
  const url = new URL(window.location.href);
  url.searchParams.set("section", reportSectionIds[index]);
  url.hash = "";
  window.history.replaceState(window.history.state, "", url.toString());
}

function ignoresKeys(event: KeyboardEvent) {
  const target = event.target instanceof Element ? event.target : null;
  return (
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    Boolean(target?.closest("input, textarea, select, [contenteditable]")) ||
    Boolean(document.querySelector('[role="dialog"]'))
  );
}

export function useAppReportSection(enabled: boolean) {
  const [index, setIndex] = useState(initialIndex);
  const go = useCallback((next: number) => {
    const bounded = Math.max(0, Math.min(reportSectionIds.length - 1, next));
    setIndex(bounded);
    writeSection(bounded);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (ignoresKeys(event)) return;
      const step = NEXT_KEYS.has(event.key)
        ? 1
        : PREVIOUS_KEYS.has(event.key)
          ? -1
          : 0;
      if (!step) return;
      event.preventDefault();
      setIndex((current) => {
        const bounded = Math.max(
          0,
          Math.min(reportSectionIds.length - 1, current + step),
        );
        writeSection(bounded);
        return bounded;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
  return { index, id: reportSectionIds[index], go };
}
