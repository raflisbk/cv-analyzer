"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAppShellFocusTrap } from "@/hooks/use-app-shell-focus-trap";
import { useAuthStore } from "@/stores/auth-store";
import { usePathyGenie } from "@/hooks/use-pathy-genie";
import { useGenieOutsideClick } from "@/hooks/use-pathy-genie-dismiss";
import { useDialogOpen } from "@/hooks/use-pathy-genie-dialog";
import { useGenieFocusSwap } from "@/hooks/use-pathy-genie-focus";
import { useGenieLift } from "@/hooks/use-pathy-genie-lift";
import { isChatRoute } from "@/components/app-shell/chat-route";
import { GENIE_CONTENT } from "@/lib/pathy/genie-content";
import GenieButton from "./genie-button";
import GenieFigure from "./genie-figure";
import GeniePanel from "./genie-panel";
import GenieSmoke from "./genie-smoke";
import styles from "./genie.module.css";

export default function PathyGenie() {
  const genie = usePathyGenie();
  const { phase, topic, step, reduced, close } = genie;
  const stage = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLButtonElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const chat = isChatRoute(usePathname());
  const dialogOpen = useDialogOpen();
  const lift = useGenieLift(chat);
  const name = useAuthStore((state) => state.user?.name?.split(" ")[0] ?? null);
  const active = phase === "open";
  useAppShellFocusTrap(active && !dialogOpen, stage, close);
  useGenieOutsideClick(active, stage, close);
  useGenieFocusSwap(phase, figure, button);
  useEffect(() => {
    if (dialogOpen) {
      close();
    }
  }, [dialogOpen, close]);
  if (dialogOpen) {
    return null;
  }
  const pose = topic ? GENIE_CONTENT[topic].poses[step] : "wizard";
  return (
    <div
      ref={stage}
      className={styles.stage}
      data-phase={phase}
      data-reduced={reduced}
      data-stacked={!chat}
      style={
        lift === null
          ? undefined
          : ({ "--genie-bottom": `${lift}px` } as React.CSSProperties)
      }
    >
      {phase !== "closed" && (
        <>
          {!reduced && <GenieSmoke key={phase} phase={phase} />}
          <GeniePanel
            topic={topic}
            step={step}
            scored={genie.scored}
            name={name}
            close={close}
            choose={genie.choose}
            back={genie.back}
            advance={genie.advance}
            go={genie.go}
          />
          <GenieFigure innerRef={figure} pose={pose} close={close} />
        </>
      )}
      {phase !== "open" && (
        <GenieButton innerRef={button} toggle={genie.toggle} />
      )}
    </div>
  );
}
