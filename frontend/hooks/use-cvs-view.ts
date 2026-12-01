"use client";

import { useEffect, useState } from "react";
import {
  readStoredView,
  writeStoredView,
  type CvsView,
} from "@/lib/app-cvs/view-storage";

export function useCvsView(): [CvsView, (view: CvsView) => void] {
  const [view, setView] = useState<CvsView>("grid");
  useEffect(() => setView(readStoredView()), []);
  const choose = (next: CvsView) => {
    setView(next);
    writeStoredView(next);
  };
  return [view, choose];
}
