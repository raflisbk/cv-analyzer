"use client";

import type { Editor } from "@tiptap/core";
import { replaceDocumentText } from "@/lib/app-workspace/document-edit";
import type { useAppWorkspaceHighlight } from "@/hooks/use-app-workspace-highlight";
import { AskPathy, askPathyKey } from "./ask-pathy/ask-pathy";

function hasLiveSelection() {
  return !window.getSelection()?.isCollapsed;
}

export function EditorInlinePopover({
  jobId,
  source,
  editor,
  highlight,
}: {
  jobId: string;
  source: string;
  editor: Editor | null;
  highlight: ReturnType<typeof useAppWorkspaceHighlight>;
}) {
  if (!highlight.selectedText || !highlight.rect) {
    return null;
  }
  const target = { text: highlight.selectedText, rect: highlight.rect };
  return (
    <AskPathy
      key={askPathyKey(target)}
      jobId={jobId}
      source={source}
      target={target}
      startOpen={!hasLiveSelection()}
      onApply={(text) => replaceDocumentText(editor, target.text, text)}
      onClose={highlight.close}
      returnFocus={() => editor?.commands.focus()}
    />
  );
}
