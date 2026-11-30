"use client";

import type { ReactNode } from "react";
import { PathyContext } from "./pathy-context";
import { usePathyController } from "@/hooks/use-pathy-controller";
import PathyTour from "./pathy-tour";

export default function PathyProvider({ children }: { children: ReactNode }) {
  const { tour, setTour, api } = usePathyController();
  return (
    <PathyContext.Provider value={api}>
      {children}
      <PathyTour name={tour} close={() => setTour(null)} />
    </PathyContext.Provider>
  );
}
