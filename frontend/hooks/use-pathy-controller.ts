"use client";

import { useMemo, useState } from "react";
import { burstConfetti } from "@/lib/pathy/confetti";
import type { PathyApi } from "@/components/pathy/pathy-context";

export function usePathyController() {
  const [tour, setTour] = useState<string | null>(null);
  const api = useMemo<PathyApi>(
    () => ({
      react: (_pose, _text, anchor) => burstConfetti(anchor ?? null),
      burst: (anchor) => burstConfetti(anchor ?? null),
      startTour: (name = "full") => setTour(name),
    }),
    [],
  );
  return { tour, setTour, api };
}
