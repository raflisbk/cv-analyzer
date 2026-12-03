"use client";

import { useMemo } from "react";
import type { SuggestionAnchorRecord } from "@/lib/workspace";
import type { SuggestionCard } from "@/lib/types";
import { AnnotationHitArea, type AnnotationText } from "./annotation-hit-area";

interface AnnotationOverlayProps {
  anchors: SuggestionAnchorRecord[];
  pageIndex: number;
  pageHeight: number;
  scale: number;
  suggestions?: SuggestionCard[];
}

function textsById(suggestions: SuggestionCard[]) {
  const map = new Map<string, AnnotationText>();
  for (const card of suggestions) {
    card.suggestions.forEach((item, index) => {
      map.set(`${card.section}_${index}_0`, {
        current: item.originalText ?? "",
        suggestion: item.afterText || item.explanation || item.text,
      });
    });
  }
  return map;
}

export function AnnotationOverlay({
  anchors,
  pageIndex,
  pageHeight,
  scale,
  suggestions = [],
}: AnnotationOverlayProps) {
  const texts = useMemo(() => textsById(suggestions), [suggestions]);
  if (scale <= 0) {
    return null;
  }
  return anchors
    .filter((anchor) => anchor.page_index === pageIndex)
    .map((anchor) => {
      const found = texts.get(anchor.suggestion_id);
      return (
        <AnnotationHitArea
          key={anchor.suggestion_id}
          anchor={anchor}
          scale={scale}
          pageHeight={pageHeight}
          text={{
            current: found?.current || anchor.text_anchor,
            suggestion: found?.suggestion || anchor.text_anchor,
          }}
        />
      );
    });
}
