"use client";

import { useEffect, useState } from "react";

export const SEARCH_DEBOUNCE_MS = 250;
export const SEARCH_MAX = 80;

export function useHistorySearch() {
  const [query, setQuery] = useState("");
  const [delayed, setDelayed] = useState("");
  const trimmed = query.trim().slice(0, SEARCH_MAX);

  useEffect(() => {
    if (!trimmed) {
      setDelayed("");
      return;
    }
    const timer = setTimeout(() => setDelayed(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  return {
    query,
    setQuery,
    clear: () => setQuery(""),
    term: trimmed ? delayed : "",
  };
}
