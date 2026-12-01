"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { readToolbarState } from "@/lib/tiptap/toolbar-state";
import type { ToolDef } from "@/components/app-workspace/toolbar/tool-defs";

function snapshot(editor: Editor, tools: ToolDef[]) {
  const active: Record<string, boolean> = {};
  const enabled: Record<string, boolean> = {};
  for (const tool of tools) {
    active[tool.id] = tool.active?.(editor) ?? false;
    enabled[tool.id] =
      editor.isEditable && tool.run(editor.can().chain()).run();
  }
  return { ...readToolbarState(editor), active, enabled };
}

export type ToolbarSnapshot = ReturnType<typeof snapshot>;

export function useAppWorkspaceEditorToolbar(
  editor: Editor | null,
  tools: ToolDef[],
): ToolbarSnapshot | null {
  return useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current ? snapshot(current, tools) : null,
  });
}
