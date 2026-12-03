"use client";

import { useRef } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { useWorkspaceV2Store } from "@/lib/stores/workspace-v2-store";
import { getAnnotationPriorityColor } from "@/lib/suggestion-priority";
import type { SuggestionAnchorRecord } from "@/lib/workspace";
import { AnnotationCard } from "./annotation-card";
import { AnnotationAppliedPatch } from "./annotation-applied-patch";
import styles from "./annotation.module.css";

export interface AnnotationText {
  current: string;
  suggestion: string;
}

interface Props {
  anchor: SuggestionAnchorRecord;
  scale: number;
  pageHeight: number;
  text: AnnotationText;
}

export function AnnotationHitArea({ anchor, scale, pageHeight, text }: Props) {
  const { t } = useT();
  const hitRef = useRef<HTMLButtonElement>(null);
  const id = anchor.suggestion_id;
  const status = useWorkspaceV2Store((s) => s.suggestionStatuses[id]);
  const active = useWorkspaceV2Store((s) => s.activeSuggestionId === id);
  const setActive = useWorkspaceV2Store((s) => s.setActiveSuggestionId);
  const setStatus = useWorkspaceV2Store((s) => s.setSuggestionStatus);
  const original = useWorkspaceV2Store((s) => s.viewMode === "original");
  if (original || status === "dismissed") {
    return null;
  }
  const color = getAnnotationPriorityColor(anchor.priority);
  const box = {
    left: anchor.rect.x * scale,
    top: anchor.rect.y * scale,
    width: anchor.rect.w * scale,
    height: anchor.rect.h * scale,
  };
  if (status === "applied") {
    return <AnnotationAppliedPatch box={box} text={text.suggestion} />;
  }
  const below = anchor.rect.y < pageHeight * 0.55;
  const resolve = (next: "applied" | "dismissed") => {
    setStatus(id, next);
    setActive(null);
  };
  return (
    <>
      <button
        ref={hitRef}
        type="button"
        className={styles.hit}
        data-suggestion-id={id}
        aria-expanded={active}
        aria-label={t("appWorkspace.pdf.suggestion", {
          text: text.suggestion.slice(0, 60),
        })}
        style={{
          ...box,
          background: color.bg,
          borderBottom: `2px solid ${color.border}`,
        }}
        onClick={() => setActive(id)}
      />
      {active && (
        <AnnotationCard
          current={text.current}
          suggestion={text.suggestion}
          placement={
            below
              ? { top: box.top + box.height + 10 }
              : { bottom: (pageHeight - anchor.rect.y) * scale + 10 }
          }
          apply={() => resolve("applied")}
          dismiss={() => resolve("dismissed")}
          close={() => setActive(null)}
          returnFocus={() => hitRef.current?.focus()}
        />
      )}
    </>
  );
}
