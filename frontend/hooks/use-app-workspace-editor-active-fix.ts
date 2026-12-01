"use client";

import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/core";

export function useAppWorkspaceEditorActiveFix(
  editor: Editor | null,
  open: boolean,
  onHighlight: (target: HTMLElement) => void,
) {
  const [fixId, setFixId] = useState<string | null>(null);
  const activeId = open ? fixId : null;
  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      editor.commands.setActiveSuggestion(activeId);
    }
  }, [editor, activeId]);
  return (target: HTMLElement) => {
    setFixId(target.dataset.fixId ?? null);
    onHighlight(target);
  };
}
