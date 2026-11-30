"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GENIE_CONTENT, type GenieTopic } from "@/lib/pathy/genie-content";
import { hasScoredCv } from "@/lib/pathy/genie-order";

export type GeniePhase = "closed" | "open" | "closing";

export const GENIE_CLOSE_MS = 650;

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function usePathyGenie() {
  const [phase, setPhase] = useState<GeniePhase>("closed");
  const [topic, setTopic] = useState<GenieTopic | null>(null);
  const [step, setStep] = useState(0);
  const [scored, setScored] = useState(false);
  const [reduced, setReduced] = useState(false);
  const phaseRef = useRef<GeniePhase>("closed");
  const timer = useRef<number | undefined>(undefined);
  const pathname = usePathname();
  const router = useRouter();

  const move = useCallback((next: GeniePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);
  const open = useCallback(() => {
    window.clearTimeout(timer.current);
    setScored(hasScoredCv(pathname));
    setReduced(prefersReducedMotion());
    setTopic(null);
    setStep(0);
    move("open");
  }, [pathname, move]);
  const close = useCallback(() => {
    if (phaseRef.current !== "open") {
      return;
    }
    if (prefersReducedMotion()) {
      move("closed");
      return;
    }
    move("closing");
    timer.current = window.setTimeout(() => move("closed"), GENIE_CLOSE_MS);
  }, [move]);
  const toggle = useCallback(
    () => (phaseRef.current === "open" ? close() : open()),
    [open, close],
  );
  const choose = useCallback((next: GenieTopic) => {
    setTopic(next);
    setStep(0);
  }, []);
  const back = useCallback(() => setTopic(null), []);
  const advance = useCallback(() => setStep((value) => value + 1), []);
  const go = useCallback(() => {
    const route = topic ? GENIE_CONTENT[topic].route : null;
    close();
    if (route) {
      router.push(route);
    }
  }, [topic, close, router]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return {
    phase,
    topic,
    step,
    scored,
    reduced,
    toggle,
    close,
    choose,
    back,
    advance,
    go,
  };
}
