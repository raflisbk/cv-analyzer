"use client";

import type { useInlineEdit } from "@/hooks/use-inline-edit";
import { useWorkspaceV2Store } from "@/lib/stores/workspace-v2-store";
import { AskPathy, askPathyKey } from "../ask-pathy/ask-pathy";

export function PdfAskPathy({
  jobId,
  source,
  inline,
  returnFocus,
}: {
  jobId: string;
  source: string;
  inline: ReturnType<typeof useInlineEdit>;
  returnFocus: () => void;
}) {
  const applyInlineEdit = useWorkspaceV2Store((s) => s.applyInlineEdit);
  const { state } = inline;
  if (!state.isVisible || !state.selectionRect) {
    return null;
  }
  const target = { text: state.selectedText, rect: state.selectionRect };
  return (
    <AskPathy
      key={askPathyKey(target)}
      jobId={jobId}
      source={source}
      target={target}
      onApply={(text) => {
        applyInlineEdit(
          `inline-edit-${Date.now()}`,
          target.text,
          text,
          state.rectPercent,
        );
        return true;
      }}
      onClose={inline.closePopover}
      returnFocus={returnFocus}
    />
  );
}
