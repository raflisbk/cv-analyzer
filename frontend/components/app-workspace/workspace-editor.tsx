"use client";

import { useRef, useState } from "react";
import type { Editor, JSONContent } from "@tiptap/core";
import { useAppWorkspaceScrollAssist } from "@/hooks/use-app-workspace-scroll-assist";
import { useAppWorkspaceEditorContent } from "@/hooks/use-app-workspace-editor-content";
import { useAppWorkspaceEditorActiveFix } from "@/hooks/use-app-workspace-editor-active-fix";
import type { useAppWorkspaceEditorPanel } from "@/hooks/use-app-workspace-editor-panel";
import { useAppWorkspaceHighlight } from "@/hooks/use-app-workspace-highlight";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { EditorToolbar } from "./editor-toolbar";
import { EditorFrame } from "./editor-frame";
import { EditorInlinePopover } from "./editor-inline-popover";
import { ScrollMore } from "./scroll-more";

interface Props {
  jobId: string;
  source: string;
  draftContent?: JSONContent;
  fixes: WorkspaceFix[];
  panel: ReturnType<typeof useAppWorkspaceEditorPanel>;
  onChange: (content: Record<string, unknown>) => void;
  onEditor: (editor: Editor | null) => void;
}
export function WorkspaceEditor({
  jobId,
  source,
  draftContent,
  fixes,
  panel,
  onChange,
  onEditor,
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(100);
  const editor = useAppWorkspaceEditorContent(
    source,
    draftContent,
    fixes,
    onChange,
    onEditor,
  );
  const highlight = useAppWorkspaceHighlight(jobId, fixes);
  const onHighlight = useAppWorkspaceEditorActiveFix(
    editor,
    Boolean(highlight.rect),
    highlight.onHighlight,
  );
  const scroll = useAppWorkspaceScrollAssist(frame, jobId);
  return (
    <>
      <EditorToolbar
        editor={editor}
        zoom={zoom}
        setZoom={setZoom}
        panelOpen={panel.open}
        togglePanel={panel.toggle}
      />
      <EditorFrame
        frame={frame}
        editor={editor}
        zoom={zoom}
        onSelection={highlight.onSelection}
        onHighlight={onHighlight}
      />
      <ScrollMore visible={scroll.hasMore} onClick={scroll.scrollMore} />
      <EditorInlinePopover
        jobId={jobId}
        source={source}
        editor={editor}
        highlight={highlight}
      />
    </>
  );
}
