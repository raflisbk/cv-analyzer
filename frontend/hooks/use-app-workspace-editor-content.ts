"use client";

import { useEffect, useRef } from "react";
import { useEditor } from "@tiptap/react";
import type { Editor, JSONContent } from "@tiptap/core";
import { contentHtml } from "@/lib/app-workspace/content";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { useT } from "@/components/i18n/i18n-provider";
import { workspaceExtensions } from "@/lib/tiptap/workspace-extensions";

export function useAppWorkspaceEditorContent(
  source: string,
  draftContent: JSONContent | undefined,
  fixes: WorkspaceFix[],
  onChange: (content: Record<string, unknown>) => void,
  onEditor: (editor: Editor | null) => void,
) {
  const editedRef = useRef(false);
  const { t } = useT();
  const editor = useEditor({
    immediatelyRender: false,
    extensions: workspaceExtensions(),
    content: "<p></p>",
    onUpdate: ({ editor: current }) => {
      editedRef.current = true;
      onChange(current.getJSON());
    },
  });
  useEffect(() => {
    onEditor(editor);
    return () => onEditor(null);
  }, [editor, onEditor]);
  useEffect(() => {
    if (editor && (source || draftContent) && !editedRef.current) {
      editor.commands.setContent(
        draftContent ??
          contentHtml(source, fixes, (label) =>
            t(`appWorkspacePanel.fixes.labels.${label}`),
          ),
        {
          emitUpdate: false,
        },
      );
    }
  }, [editor, source, fixes, draftContent, t]);
  return editor;
}
